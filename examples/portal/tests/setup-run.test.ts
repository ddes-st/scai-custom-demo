import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { fakeXmc } from "./helpers/fake-xmc";
import { checkSite, fixSite, runPortalSetup } from "../src/lib/portal/setup/core.mjs";

// the setup core end to end against an in-memory Authoring API: a portal, then its microsites
const LANGS = ["fr-FR", "it-IT", "de-DE", "es-ES"];
const base = { cropNames: [], partnerKits: [], vertical: null, branding: {}, theme: null, dealers: 6 };
const COL = "collection-veltrane";
const opts = (site: string, appId = "app-1") => ({ collection: COL, site, languages: LANGS, publish: true, marketplaceAppId: appId, headUrl: "https://veltrane.example", publicHost: `${site}.example` });

const MARQUE = { brand: { id: "VELT.Brand.Arvenne", name: "Arvenne" }, logo: "arvenne-logo-asset", models: [{ id: "cadence-e-style", name: "Arvenne Cadence-e Style" }, { id: "cadence-e-gt", name: "Arvenne Cadence-e GT Long Range" }] };
const fieldOf = (it: { langs: Map<string, Map<string, string>> } | null, name: string) => it?.langs.get("en")?.get(name) ?? "";

async function portalThen(micro: { joint: boolean; appId?: string; microsite?: unknown }) {
  const x = fakeXmc(COL, "portal-veltrane");
  await runPortalSetup({ gql: x.gql, log: () => {}, discovery: { ...base, siteKind: "portal" }, options: opts("portal-veltrane") });
  x.reset(); x.addSite("cadence-e-reveal");
  const lines: string[] = [];
  const discovery = { ...base, branding: { wordmark: "Veltrane" }, siteKind: "microsite", joint: micro.joint, microsite: micro.microsite ?? null };
  await runPortalSetup({ gql: x.gql, log: (l: string) => lines.push(l), discovery, options: opts("cadence-e-reveal", micro.appId) });
  const at = (p: string) => x.byPath(`sitecore/content/${COL}/cadence-e-reveal/${p}`);
  return { x, lines, at, quick: lines.some((l) => /quick microsite run/.test(l)) };
}

describe("setup runs (in-memory Authoring API)", () => {
  test("a joint microsite after its portal: quick, lean, no dictionary of its own", async () => {
    const { x, at, quick } = await portalThen({ joint: true });
    assert.equal(quick, true);
    assert.ok(x.total() < 400, `a quick microsite run made ${x.total()} calls`);
    assert.equal(x.calls.publishItem, 1); // only the site, not the collection's templates and renderings
    assert.ok(at("Home/dealers"));
    assert.ok(at("Data/Portal Picks/Featured models"));
    for (const portalOnly of ["Dictionary/Portal", "Data/Portal Banners", "Data/Content Hub Profiles", "Data/Partners", "Data/Lookups", "Data/Portal Picks/Featured products", "Home/brands"]) assert.equal(at(portalOnly), null, `${portalOnly} on the microsite`);
  });
  test("a microsite on its own deployment keeps its dictionary", async () => {
    const { at, quick } = await portalThen({ joint: false });
    assert.equal(quick, true);
    assert.ok(at("Dictionary/Portal/portal-download"));
  });
  test("a microsite's header shows its marque; its model highlights start with the marque's cars", async () => {
    const { at } = await portalThen({ joint: true, microsite: MARQUE });
    const header = at("Data/Portal Header/Header");
    assert.equal(fieldOf(header, "Wordmark"), "Arvenne");
    assert.deepEqual(JSON.parse(fieldOf(header, "LogoPick")).items.map((i: { id: string }) => i.id), ["arvenne-logo-asset"]);
    assert.deepEqual(JSON.parse(fieldOf(at("Data/Portal Picks/Featured models"), "Picks")), { definition: "M_PCM_Product", items: MARQUE.models });
  });
  test("a microsite's pages show its own header, not the portal's (each site has its own Header partial)", async () => {
    const { x, at } = await portalThen({ joint: true, microsite: MARQUE });
    const portalHeader = x.byPath(`sitecore/content/${COL}/portal-veltrane/Data/Portal Header/Header`)!;
    const portalPartial = x.byPath(`sitecore/content/${COL}/portal-veltrane/Presentation/Partial Designs/Header`)!.shared.get("__Renderings") ?? "";
    assert.ok(portalPartial.includes(`s:ds="{${portalHeader.id}}"`), "the portal Header partial points at the portal header");
    const own = `{${at("Data/Portal Header/Header")!.id}}`;
    const microPartial = at("Presentation/Partial Designs/Header")!.shared.get("__Renderings") ?? "";
    assert.ok(microPartial.includes(`s:ds="${own}"`), "the microsite Header partial points at the microsite header");
    const mapping = at("Presentation/Page Designs")!.shared.get("TemplatesMapping") ?? "";
    assert.ok(mapping.includes("="), "the microsite maps its page templates to its Page Design");
    const portalHome = x.byPath(`sitecore/content/${COL}/portal-veltrane/Home`)!.shared.get("__Renderings") ?? "";
    assert.ok(!portalHome.includes("headless-header"), "the portal's own pages keep the header on the partial");
  });
  test("a second microsite run keeps its pages as the setup's (no 'changed in SitecoreAI')", async () => {
    const { x } = await portalThen({ joint: true, microsite: MARQUE });
    const lines: string[] = [];
    await runPortalSetup({ gql: x.gql, log: (l: string) => lines.push(l), discovery: { ...base, branding: { wordmark: "Veltrane" }, siteKind: "microsite", joint: true, microsite: MARQUE }, options: opts("cadence-e-reveal") });
    assert.deepEqual(lines.filter((l) => /changed in SitecoreAI/.test(l)), []);
  });
  test("what the author changed stays on a second run", async () => {
    const x = await portalThen({ joint: true, microsite: MARQUE });
    const header = x.at("Data/Portal Header/Header")!, picks = x.at("Data/Portal Picks/Featured models")!;
    header.langs.get("en")!.set("Wordmark", "Cadence-e");
    picks.langs.get("en")!.set("Picks", JSON.stringify({ definition: "M_PCM_Product", items: [{ id: "volna-e", name: "Arvenne Volna-e" }] }));
    await runPortalSetup({ gql: x.x.gql, log: () => {}, discovery: { ...base, branding: { wordmark: "Veltrane" }, siteKind: "microsite", joint: true, microsite: MARQUE }, options: opts("cadence-e-reveal") });
    assert.equal(fieldOf(header, "Wordmark"), "Cadence-e");
    assert.equal(JSON.parse(fieldOf(picks, "Picks")).items[0].id, "volna-e");
  });
  test("the header logo follows the brand's master asset; a logo the author picked stays", async () => {
    const x = await portalThen({ joint: true, microsite: MARQUE });
    const header = x.at("Data/Portal Header/Header")!;
    const rerun = (logo: string) => runPortalSetup({ gql: x.x.gql, log: () => {}, discovery: { ...base, branding: { wordmark: "Veltrane" }, siteKind: "microsite", joint: true, microsite: { ...MARQUE, logo } }, options: opts("cadence-e-reveal") });
    await rerun("arvenne-new-master");
    assert.equal(JSON.parse(fieldOf(header, "LogoPick")).items[0].id, "arvenne-new-master");
    const picked = JSON.stringify({ definition: "M_Asset", max: 1, items: [{ id: "group-logo", name: "Veltrane Logo" }], src: "https://hub.example" });
    header.langs.get("en")!.set("LogoPick", picked);
    await rerun("arvenne-third");
    assert.equal(fieldOf(header, "LogoPick"), picked);
  });
  test("without a marque: the deployment's wordmark, nothing picked", async () => {
    const { at } = await portalThen({ joint: true });
    assert.equal(fieldOf(at("Data/Portal Header/Header"), "Wordmark"), "Veltrane");
    assert.equal(fieldOf(at("Data/Portal Header/Header"), "LogoPick"), "");
  });
  test("another app than the one that set up the collection: the full run", async () => {
    const { quick, x } = await portalThen({ joint: true, appId: "app-2" });
    assert.equal(quick, false);
    assert.ok(x.calls.publishItem >= 3);
  });
  test("the portal's default page layout stays the portal's after a full microsite run", async () => {
    const { x } = await portalThen({ joint: true, appId: "app-2" });
    const sv = x.byPath(`sitecore/templates/Project/core/Brand Hub/Portal/Portal Section Page/__Standard Values`);
    const header = x.byPath(`sitecore/content/${COL}/portal-veltrane/Data/Portal Header/Header`);
    const partial = x.byPath(`sitecore/content/${COL}/portal-veltrane/Presentation/Partial Designs/Header`);
    assert.ok(sv?.shared.get("__Renderings")?.includes("headless-main"), "section standard values keep the compact hero");
    assert.ok(!sv?.shared.get("__Renderings")?.includes("headless-header"), "standard values leave the header to the Page Design");
    assert.ok(partial?.shared.get("__Renderings")?.includes(`{${header!.id}}`), "the portal Header partial still points at the portal header");
  });
  test("a page whose own layout blanks the header and footer: the check spots it, the fix brings them back", async () => {
    const x = fakeXmc(COL, "portal-veltrane");
    await runPortalSetup({ gql: x.gql, log: () => {}, discovery: { ...base, siteKind: "portal" }, options: opts("portal-veltrane") });
    const headerXml = x.byPath(`sitecore/content/${COL}/portal-veltrane/Presentation/Partial Designs/Header`)!.shared.get("__Renderings")!;
    const footerXml = x.byPath(`sitecore/content/${COL}/portal-veltrane/Presentation/Partial Designs/Footer`)!.shared.get("__Renderings")!;
    const uid = (ph: string) => new RegExp(`uid="(\\{[^"]+\\})"[^>]*(?:s:)?ph="${ph}"`).exec(ph === "headless-header" ? headerXml : footerXml)![1];
    const carousel = '<r uid="{CF74BCB0-78F1-8F3E-FD68-32B2861D56E6}" s:par="Variant=carousel&amp;Columns=1" />';
    const blank = (u: string) => `<r uid="${u}" s:id="{00000000-0000-0000-0000-000000000000}" />`;
    const home = x.byPath(`sitecore/content/${COL}/portal-veltrane/Home`)!;
    home.langs.get("en")!.set("__Final Renderings", `<r xmlns:p="p" xmlns:s="s" p:p="1"><d id="{FE5D7FDF-89C0-4D99-9AA3-B5FBD009C9F3}">${carousel}${blank(uid("headless-header"))}${blank(uid("headless-footer"))}</d></r>`);
    const site = { collection: COL, site: "portal-veltrane", languages: ["en"] };
    const before = (await checkSite({ gql: x.gql }, site)).find((c: { id: string }) => c.id === "chrome")!;
    assert.equal(before.status, "warn");
    assert.match(before.detail, /Home/);
    x.reset();
    await fixSite({ gql: x.gql }, "chrome", site);
    assert.equal(home.langs.get("en")!.get("__Final Renderings"), `<r xmlns:p="p" xmlns:s="s" p:p="1"><d id="{FE5D7FDF-89C0-4D99-9AA3-B5FBD009C9F3}">${carousel}</d></r>`);
    assert.equal(x.calls.publishItem, 1); // that page only
    assert.equal((await checkSite({ gql: x.gql }, site)).find((c: { id: string }) => c.id === "chrome")!.status, "ok");
  });
  test("the brand hub setup writes the indigo accent when Accent is empty", async () => {
    const x = fakeXmc(COL, "portal-veltrane");
    await runPortalSetup({ gql: x.gql, log: () => {}, discovery: { ...base, siteKind: "portal" }, options: { ...opts("portal-veltrane"), reset: false } });
    const settings = x.byPath(`sitecore/content/${COL}/portal-veltrane/Settings/Portal Settings`)!;
    assert.equal(fieldOf(settings, "Accent"), "#3c1f8b");
    assert.equal(JSON.parse(fieldOf(settings, "ThemeVars") || "{}")["--site-canvas"], "#ffffff");
    settings.langs.get("en")!.set("Accent", "#112233");
    settings.langs.get("en")!.set("ThemeVars", JSON.stringify({ "--site-canvas": "#eeeeee" }));
    await runPortalSetup({ gql: x.gql, log: () => {}, discovery: { ...base, siteKind: "portal" }, options: { ...opts("portal-veltrane"), reset: false, publish: false } });
    assert.equal(fieldOf(settings, "Accent"), "#112233");
    assert.equal(JSON.parse(fieldOf(settings, "ThemeVars"))["--site-canvas"], "#eeeeee");
  });
  test("the portal setup creates Header and Footer partials and maps the page templates", async () => {
    const x = fakeXmc(COL, "portal-veltrane");
    await runPortalSetup({ gql: x.gql, log: () => {}, discovery: { ...base, siteKind: "portal" }, options: opts("portal-veltrane") });
    const header = x.byPath(`sitecore/content/${COL}/portal-veltrane/Presentation/Partial Designs/Header`);
    const footer = x.byPath(`sitecore/content/${COL}/portal-veltrane/Presentation/Partial Designs/Footer`);
    const design = x.byPath(`sitecore/content/${COL}/portal-veltrane/Presentation/Page Designs/Default`);
    const mapping = x.byPath(`sitecore/content/${COL}/portal-veltrane/Presentation/Page Designs`)!.shared.get("TemplatesMapping") ?? "";
    const homeTpl = x.byPath(`sitecore/templates/Project/core/Brand Hub/Portal/Portal Home Page`)!;
    assert.equal(header?.shared.get("Signature"), "header");
    assert.equal(footer?.shared.get("Signature"), "footer");
    assert.ok(header?.shared.get("__Renderings")?.includes("headless-header"));
    assert.ok(footer?.shared.get("__Renderings")?.includes("headless-footer"));
    assert.equal(design?.shared.get("PartialDesigns"), `{${header!.id}}|{${footer!.id}}`);
    assert.ok(mapping.toUpperCase().includes(homeTpl.id.toUpperCase()));
    assert.equal(x.byPath(`sitecore/content/${COL}/portal-veltrane/Home`)!.shared.get("Page Design"), `{${design!.id}}`);
    const pageTpl = x.byPath(`sitecore/templates/Project/core/Brand Hub/Page`)!;
    const sectionTpl = x.byPath(`sitecore/templates/Project/core/Brand Hub/Portal/Portal Section Page`)!;
    const detailTpl = x.byPath(`sitecore/templates/Project/core/Brand Hub/Portal/Portal Detail Page`)!;
    assert.ok(mapping.toUpperCase().includes(pageTpl.id.toUpperCase()));
    assert.equal(x.byPath(`sitecore/templates/Project/core/Brand Hub/Portal/Portal Home Page/__Standard Values`)!.shared.get("__Masters"), `{${sectionTpl.id}}`);
    assert.equal(x.byPath(`sitecore/templates/Project/core/Brand Hub/Portal/Portal Section Page/__Standard Values`)!.shared.get("__Masters"), `{${sectionTpl.id}}|{${detailTpl.id}}`);
    assert.equal(x.byPath(`sitecore/templates/Project/core/Brand Hub/Portal/Portal Detail Page/__Standard Values`)!.shared.get("__Masters") ?? "", "");
    assert.equal(x.byPath(`sitecore/content/${COL}/portal-veltrane/Home`)!.shared.get("__Masters"), `{${sectionTpl.id}}`);
    assert.equal(x.byPath(`sitecore/content/${COL}/portal-veltrane/Home/sales`)!.shared.get("__Masters"), `{${sectionTpl.id}}|{${detailTpl.id}}`);
  });
  test("standard values without an English version still get the page design layout and insert options", async () => {
    const x = fakeXmc(COL, "portal-veltrane");
    x.byPath(`sitecore/templates/Project/core/Brand Hub/Page/__Standard Values`)!.langs.delete("en");
    await runPortalSetup({ gql: x.gql, log: () => {}, discovery: { ...base, siteKind: "portal" }, options: { ...opts("portal-veltrane"), reset: false } });
    const pageSv = x.byPath(`sitecore/templates/Project/core/Brand Hub/Page/__Standard Values`)!;
    const sectionTpl = x.byPath(`sitecore/templates/Project/core/Brand Hub/Portal/Portal Section Page`)!;
    const detailTpl = x.byPath(`sitecore/templates/Project/core/Brand Hub/Portal/Portal Detail Page`)!;
    assert.ok(pageSv.langs.has("en"));
    assert.equal(pageSv.shared.get("__Masters"), `{${sectionTpl.id}}|{${detailTpl.id}}`);
    assert.match(pageSv.shared.get("__Renderings") ?? "", /\bl="\{[0-9A-F-]+\}"/i);
  });
  test("create-only leaves an existing rendering; reset writes the setup value back", async () => {
    const x = fakeXmc(COL, "portal-veltrane");
    await runPortalSetup({ gql: x.gql, log: () => {}, discovery: { ...base, siteKind: "portal" }, options: { ...opts("portal-veltrane"), reset: false } });
    const header = x.byPath(`sitecore/layout/Renderings/Project/core/Brand Hub/Portal/PortalHeader`)!;
    header.shared.set("__Display name", "Author header");
    await runPortalSetup({ gql: x.gql, log: () => {}, discovery: { ...base, siteKind: "portal" }, options: { ...opts("portal-veltrane"), reset: false, publish: false } });
    assert.equal(header.shared.get("__Display name"), "Author header");
    await runPortalSetup({ gql: x.gql, log: () => {}, discovery: { ...base, siteKind: "portal" }, options: { ...opts("portal-veltrane"), reset: true, publish: false } });
    assert.equal(header.shared.get("__Display name"), "Portal header");
  });
});
