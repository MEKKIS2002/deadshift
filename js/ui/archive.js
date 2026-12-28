const gameReleases=releaseNotes.split(/^## /m).filter(Boolean).map(entry=>{
 const [heading,...notes]=entry.trim().split(/\n- /)
 const [version,title]=heading.trim().split(' — ')
 return {version,title,notes,search:entry.toLowerCase()}
})

function openArchive(){
 const dialog=document.createElement('dialog')
 dialog.className='archive'
 dialog.setAttribute('aria-label','Nightwatch changelog')
 dialog.innerHTML=`<header><strong>NIGHT<span>WATCH</span> &nbsp; / &nbsp; CHANGELOG</strong>
 <button type="button" aria-label="Close changelog">ESC ×</button></header>
 <div class="archiveBody"><aside><input type="search" placeholder="Search updates" aria-label="Search updates">
 <nav aria-label="Versions"></nav></aside><article tabindex="0"></article></div>`
 const nav=dialog.querySelector('nav'),article=dialog.querySelector('article'),input=dialog.querySelector('input')
 function show(release){
  for(const btn of nav.children)btn.setAttribute('aria-current',String(btn.value===release.version))
  article.innerHTML=`<small>${release===gameReleases[0]?'LATEST UPDATE':'UPDATE'} &nbsp; / &nbsp; V${release.version}</small><h2>${release.title}</h2>`+
   release.notes.map(note=>{
    const cut=note.indexOf(' — ')
    return '<section><b>'+note.slice(0,cut)+'</b><p>'+note.slice(cut+3)+'</p></section>'
   }).join('')
  article.scrollTop=0
 }
 function filter(){
  nav.replaceChildren()
  const query=input.value.trim().toLowerCase()
  const matches=gameReleases.filter(r=>r.search.includes(query)||'v'+r.version===query)
  for(const r of matches){
   const button=document.createElement('button')
   button.value=r.version
   button.innerHTML='<span>'+r.version+'</span>'+r.title
   button.onclick=()=>show(r)
   nav.append(button)
  }
  nav.scrollTop=0
  if(matches.length)show(matches[0])
  else article.textContent='No matching updates. Try another search.'
 }
 dialog.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();dialog.close()}}
 dialog.onclose=()=>dialog.remove()
 dialog.querySelector('header button').onclick=()=>dialog.close()
 input.oninput=filter
 filter()
 document.body.append(dialog)
 dialog.showModal()
}
