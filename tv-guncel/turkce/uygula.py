# Diller + (yalniz TV'de) %95 siniri. 'pr' ile calisirsa %95 uygulanmaz.
import json,os
C=os.path.join(os.path.dirname(os.path.abspath(__file__)))
def d(p,*c):
    s=open(p).read()
    for a,b in c:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
import sys
if 'pr' not in sys.argv: d('libs/tv/util/src/watch-state.ts',('watchPercent(p) >= 90','watchPercent(p) >= 95'))
names={'en':'English','de':'Deutsch','fr':'Français','es':'Español','pt':'Português','ru':'Русский','tr':'Türkçe'}
os.makedirs('libs/tv/ui/src/languages',exist_ok=True)
langs=[l for l in names if l!='en' and os.path.exists(C+'/diller/'+l+'.txt')]
import re
for L in langs:
    a,b=open(C+'/diller/'+L+'.txt').read().split('#PATTERNS\n')
    m=dict(l.split('=',1) for l in a.strip('\n').split('\n'))
    p=[re.split(r'(?<=\$)=',l,maxsplit=1) for l in b.strip().split('\n')]
    json.dump({'words':m,'patterns':p},open('libs/tv/ui/src/languages/%s.json'%L,'w'),ensure_ascii=False,indent=4)
imports=''.join("import %s from './languages/%s.json';\n"%(l,l) for l in langs)
listed='[\n'+''.join("    { value: '%s', label: '%s' },\n"%(l,names[l]) for l in names if l=='en' or l in langs)+']'
open('libs/tv/ui/src/language.ts','w').write('''import { Fragment, options, type VNode } from 'preact';
@@IMPORTS@@
const has = Object.prototype.hasOwnProperty;
const KEY = 'iptvnator-tv-language';
const texts: Record<string, { words: Record<string, string>; patterns: string[][] }> = { @@LANGS@@ };
export type TvLanguage = string;
export const tvLanguages = @@LIST@@;

/** The saved choice, otherwise the TV's own language. */
export function tvLanguage(): TvLanguage {
    let saved: string | null = null;
    try {
        saved = window.localStorage.getItem(KEY);
    } catch {
        // Fall back to the TV language.
    }
    const known = (code: string | null) =>
        !!code && (code === 'en' || has.call(texts, code));
    if (known(saved)) return saved!;
    const system = (navigator.language || '').slice(0, 2).toLowerCase();
    return known(system) ? system : 'en';
}
export function setTvLanguage(language: TvLanguage) {
    window.localStorage.setItem(KEY, language);
    window.location.reload();
}

const cache = new Map<string, string>();
function find(text: string): string {
    if (has.call(words, text)) return words[text];
    for (const [pattern, build] of patterns) {
        const match = pattern.exec(text);
        if (match)
            return build.replace(/\\{(t?)(\\d)\\}/g, (_, again, group) =>
                again ? find(match[+group] || '') : match[+group] || ''
            );
    }
    // "41 min watched · 20 min left" is several phrases in one string.
    return text.indexOf(' · ') > 0
        ? text.split(' · ').map(find).join(' · ')
        : text;
}
let words: Record<string, string> = {};
let patterns: [RegExp, string][] = [];
function translate(text: string): string {
    const known = cache.get(text);
    if (known !== undefined) return known;
    if (has.call(words, text)) return words[text];
    const core = text.replace(/\\s+/g, ' ').trim();
    const found = core && find(core);
    const result =
        found === core
            ? text
            : (/^\\s/.test(text) ? ' ' : '') +
              found +
              (/\\s$/.test(text) ? ' ' : '');
    if (cache.size > 3000) cache.clear();
    cache.set(text, result);
    return result;
}
const attributes = ['aria-label', 'aria-valuetext', 'data-tip', 'placeholder', 'title', 'alt'];
/** Translates texts as elements are created; unknown texts stay as they are. */
export function startTvLanguage() {
    const language = tvLanguage();
    if (language === 'en') return;
    words = texts[language].words;
    patterns = texts[language].patterns.map(([source, build]) => [
        new RegExp(source),
        build,
    ]);
    document.documentElement.lang = language;
    const previous = options.vnode;
    options.vnode = (vnode: VNode) => {
        if (typeof vnode.type === 'string' || vnode.type === Fragment) {
            const props = vnode.props as Record<string, unknown>;
            for (const name of attributes)
                if (typeof props[name] === 'string')
                    props[name] = translate(props[name] as string);
            const children = props['children'];
            if (typeof children === 'string')
                props['children'] = translate(children);
            else if (Array.isArray(children))
                props['children'] = children.map((child) =>
                    typeof child === 'string' ? translate(child) : child
                );
        }
        previous?.(vnode);
    };
}
'''.replace('@@IMPORTS@@',imports).replace('@@LANGS@@',', '.join(langs)).replace('@@LIST@@',listed))
d('libs/tv/ui/src/index.ts',("export * from './focus';","export * from './focus';\nexport { setTvLanguage, startTvLanguage, tvLanguage, tvLanguages } from './language';"))
d('apps/tv/src/main.tsx',("import { currentTvPlatform }","import { currentTvPlatform, startTvLanguage }"),("render(<TvApp","startTvLanguage();\nrender(<TvApp"))
d('libs/tv/feature/src/settings-preferences.tsx',("import { TvSelect }","import { setTvLanguage, tvLanguage, tvLanguages, TvSelect }"),
("    const [saving, setSaving] = useState(false);\n","    const [saving, setSaving] = useState(false);\n    const [language, setLanguage] = useState(tvLanguage);\n"),
("                tv.setError('');\n            } catch","                tv.setError('');\n                // Restarts the app in the new language.\n                if (language !== tvLanguage()) setTvLanguage(language);\n            } catch"),
("""            <button
                class="primary\"""","""            {category === 'layout' ? (
                <label>
                    Language
                    <TvSelect
                        label="Language"
                        focusKey="settings:language:value"
                        value={language}
                        options={tvLanguages}
                        onChange={(next) => {
                            setLanguage(next);
                            setSaved(false);
                        }}
                    />
                </label>
            ) : null}
            <button
                class="primary\""""))
