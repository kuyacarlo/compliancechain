#!/usr/bin/env python3
"""Export each pitch-deck HTML slide to a 1280x720 PNG for visual QA.

Usage: python3 slides/preview.py [outdir]
Default outdir: slides/previews/<deck>/
Requires: playwright (python) with Chromium installed.
"""
import asyncio
import sys
from pathlib import Path

from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent
DECKS = ["decisionguard", "compliancechain", "dealblocker"]


async def export_deck(browser, name: str, outdir: Path):
    html = ROOT / f"{name}-pitch-deck.html"
    if not html.exists():
        print(f"skip {name}: run build.sh first")
        return
    ctx = await browser.new_context(
        viewport={"width": 1280, "height": 720}, java_script_enabled=False
    )
    page = await ctx.new_page()
    await page.goto(html.as_uri())
    await page.wait_for_timeout(1000)
    svgs = page.locator("svg[data-marpit-svg]")
    n = await svgs.count()
    outdir.mkdir(parents=True, exist_ok=True)
    for i in range(n):
        await svgs.nth(i).screenshot(path=str(outdir / f"{name}-{i + 1:02d}.png"))
    await ctx.close()
    print(f"{name}: {n} slides -> {outdir}")


async def main():
    outdir = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "previews"
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        for name in DECKS:
            await export_deck(browser, name, outdir / name)
        await browser.close()


if __name__ == "__main__":
    asyncio.run(main())
