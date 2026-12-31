// Web links in UNPM are opt-in. The primary action always works in a fresh browser.
export function install(t,id,label=t('初めての方はUNPMを入手','Get UNPM first')){
 const vet=id==='un-virtual-eye-tracker'
 const name=vet?'unvet':id
 return `<div class="${id==='un-denoise'?'cta':'actions'} installActions">
 <a class="${vet?'primary':'gold'}" href="/software/un-packagemanager/#install-${id}">${label} →</a>
 <a href="unpm://install/${name}">${t('UNPMで開く','Open in UNPM')} ↗</a></div>
 <div class="linkHint">${t('「UNPMで開く」は設定で「Web のリンクから開く」を有効にした方へ。','“Open in UNPM” requires “Open from websites” in UNPM Settings.')}</div>`
}
