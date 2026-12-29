# Satirin en solunda Sol tusu menuyu acar; menude Sag, gelinen karta doner.
p='libs/tv/ui/src/focus.ts'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
r("""            const target = items[index + (direction === 'ArrowRight' ? 1 : -1)];
            target?.focus();
""","""            const target =
                items[index + (direction === 'ArrowRight' ? 1 : -1)] ??
                // Holding Left stops at the first card; a new press leaves it.
                (direction === 'ArrowLeft' && !event.repeat && !fullscreen()
                    ? enterMenu(from)
                    : undefined);
            target?.focus();
""")
r("""        const root =
            document.querySelector('[data-tv-modal]') ??
            (fullscreen()""","""        const origin = direction === 'ArrowRight' && leaveMenu(from);
        if (origin) {
            origin.focus();
            origin.scrollIntoView({ block: 'nearest', inline: 'nearest' });
            return;
        }
        const root =
            document.querySelector('[data-tv-modal]') ??
            (fullscreen()""")
r("""export function installRemote(""","""let menuOrigin: { card: HTMLElement; page?: string } | undefined;
const menuPage = () =>
    document.querySelector<HTMLElement>('aside [aria-current="page"]');

/** The current page's menu entry, remembering the card to return to. */
function enterMenu(card: HTMLElement): HTMLElement | undefined {
    const entry =
        menuPage() ??
        document.querySelector<HTMLElement>('aside [data-focus="nav:home"]');
    if (!entry?.offsetWidth || document.querySelector('[data-tv-modal]'))
        return;
    menuOrigin = { card, page: menuPage()?.dataset.focus };
    return entry;
}
/** The card the menu was opened from, while its page is still shown. */
function leaveMenu(from: HTMLElement | null): HTMLElement | undefined {
    if (!from?.closest('aside')) return;
    const origin = menuOrigin;
    menuOrigin = undefined;
    return origin?.card.isConnected &&
        origin.card.offsetWidth &&
        origin.page === menuPage()?.dataset.focus
        ? origin.card
        : undefined;
}

export function installRemote(""")
open(p,'w').write(s)
