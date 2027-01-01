// Web links in UNPM are opt-in. The primary action always works in a fresh browser.
export function install(t,id,label=t('UNPMで始める','Get started with UNPM')){
 const vet=id==='un-virtual-eye-tracker'
 const name=vet?'unvet':id
 return `<div class="installBenefit">${t('UNPMなら、インストールも次の更新もひとつの画面で。','Install and update your U.N. apps in one place with UNPM.')}</div>
 <div class="${id==='un-denoise'?'cta':'actions'} installActions">
 <a class="${vet?'primary':'gold'}" href="/software/un-packagemanager/#install-${id}">${label} →</a>
 <a href="unpm://install/${name}">${t('UNPMで開く','Open in UNPM')} ↗</a></div>
 <div class="linkHint">${t('「UNPMで開く」は設定で「Web のリンクから開く」を有効にした方へ。','“Open in UNPM” requires “Open from websites” in UNPM Settings.')}</div>`
}
