(()=>{const KEY="skiKomputerCart";const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){return[]}};const save=items=>{localStorage.setItem(KEY,JSON.stringify(items));updateCount()};const updateCount=()=>{const el=document.getElementById("cart-count");if(el)el.textContent=read().reduce((n,x)=>n+x.qty,0)};const toast=document.getElementById("toast");let timer;const notify=msg=>{if(!toast)return;toast.textContent=msg;toast.classList.add("show");clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove("show"),2200)};document.addEventListener("click",event=>{const btn=event.target.closest(".add-cart");if(!btn)return;const items=read(),name=btn.dataset.name,cat=btn.dataset.category;const found=items.find(x=>x.name===name);if(found)found.qty++;else items.push({name,category:cat,qty:1});save(items);notify(name+" ditambahkan ke keranjang")});updateCount();const filters=document.querySelectorAll(".filter");const applyFilter=value=>{if(input)input.value="";if(searchStatus){searchStatus.hidden=true;searchStatus.textContent=""}if(searchGrid){searchGrid.classList.remove("search-active");searchGrid.querySelectorAll(".product-card.search-focus").forEach(card=>card.classList.remove("search-focus"))}document.querySelectorAll(".product-card").forEach(card=>{const visible=value==="Semua"||card.dataset.category===value;card.hidden=!visible;card.style.display=visible?"":""});filters.forEach(f=>f.classList.toggle("active",f.dataset.filter===value))};filters.forEach(f=>f.addEventListener("click",()=>applyFilter(f.dataset.filter)));document.querySelectorAll(".category-card[data-filter]").forEach(a=>a.addEventListener("click",()=>applyFilter(a.dataset.filter)));const searchBox=document.getElementById("search-form"),input=document.getElementById("search-input"),searchButton=document.getElementById("search-button"),searchGrid=document.getElementById("product-grid");
let searchTimer;
let searchStatus=document.getElementById("search-results-status");
if(!searchStatus&&searchGrid){searchStatus=document.createElement("div");searchStatus.id="search-results-status";searchStatus.className="search-results-status";searchStatus.setAttribute("role","status");searchStatus.setAttribute("aria-live","polite");searchGrid.parentNode.insertBefore(searchStatus,searchGrid)}
const allProductCards=()=>Array.from(document.querySelectorAll("#product-grid .product-card"));
const focusFirstSearchMatch=()=>{
  searchGrid?.querySelectorAll(".product-card.search-focus").forEach(card=>card.classList.remove("search-focus"));
  const first=searchGrid?.querySelector(".product-card:not([hidden])");
  if(first)first.classList.add("search-focus");
};
const scrollToFirstResult=()=>{
  const first=searchGrid?.querySelector(".product-card:not([hidden])");
  if(!first)return;
  const header=document.querySelector(".header");
  const offset=(header?.getBoundingClientRect().height||0)+18;
  const top=first.getBoundingClientRect().top+window.scrollY-offset;
  window.scrollTo({top:Math.max(0,top),left:0,behavior:"smooth"});
};
const runSearch=(shouldScroll=false)=>{
  const q=(input?.value||"").trim().toLocaleLowerCase("id");
  let shown=0;
  allProductCards().forEach(card=>{
    const name=(card.dataset.name||"").toLocaleLowerCase("id");
    const category=(card.dataset.category||"").toLocaleLowerCase("id");
    const details=(card.textContent||"").toLocaleLowerCase("id");
    const match=!q||name.includes(q)||category.includes(q)||details.includes(q);
    card.hidden=!match;
    card.style.display=match?"":"none";
    if(match)shown++;
  });
  if(searchGrid){
    searchGrid.classList.toggle("search-active",Boolean(q));
    if(!q)searchGrid.querySelectorAll(".product-card.search-focus").forEach(card=>card.classList.remove("search-focus"));
  }
  if(searchStatus){
    searchStatus.hidden=!q;
    searchStatus.textContent=q?(shown?shown+" produk ditemukan":"Produk tidak ditemukan untuk “"+input.value.trim()+"”"):"";
  }
  if(q)focusFirstSearchMatch();
  if(shouldScroll&&q&&shown)requestAnimationFrame(scrollToFirstResult);
};
if(input){
  // Keep the current viewport fixed while live-search filtering changes card visibility.
  if(searchGrid)searchGrid.style.overflowAnchor="none";
  input.addEventListener("input",()=>{
    clearTimeout(searchTimer);
    const scrollX=window.scrollX;
    const scrollY=window.scrollY;
    runSearch(false);
    // Restore immediately after layout so typing never jumps the page to the top.
    const root=document.documentElement;
    const previousBehavior=root.style.scrollBehavior;
    root.style.scrollBehavior="auto";
    window.scrollTo(scrollX,scrollY);
    requestAnimationFrame(()=>{
      window.scrollTo(scrollX,scrollY);
      root.style.scrollBehavior=previousBehavior;
    });
  });
  input.addEventListener("change",()=>runSearch(false));
  input.addEventListener("keydown",e=>{
    if(e.key==="Enter"){e.preventDefault();e.stopPropagation();runSearch(true)}
    if(e.key==="Escape"){input.value="";runSearch(false)}
  });
}
if(searchButton)searchButton.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();runSearch(true)});
if(searchBox)searchBox.addEventListener("submit",e=>{e.preventDefault();e.stopPropagation();runSearch(true)});
})();