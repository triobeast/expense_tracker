const STORAGE_KEY = "pockettrack_expenses_v1";
const colors = ["#7565e8","#36b88b","#f0a35e","#5d9be8","#e879a8","#e3c34f","#58b8c4","#a0a4b5"];
let expenses = [];
try { expenses = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"); } catch { expenses = []; }

const money = value => new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(value);
const $ = id => document.getElementById(id);
$("todayLabel").textContent = new Intl.DateTimeFormat("en-IN",{weekday:"short",day:"numeric",month:"short",year:"numeric"}).format(new Date());

function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses)); }
function render(){
  const total = expenses.reduce((sum,e)=>sum+e.amount,0);
  $("totalAmount").textContent = money(total);
  $("transactionCount").textContent = expenses.length;
  $("averageAmount").textContent = money(expenses.length ? total/expenses.length : 0);
  $("chartTotal").textContent = money(total).replace(".00","");
  $("listCount").textContent = `${expenses.length} ${expenses.length===1?"entry":"entries"}`;
  $("expenseRows").innerHTML = "";
  $("emptyState").style.display = expenses.length ? "none" : "block";
  [...expenses].reverse().forEach(e=>{
    const tr = document.createElement("tr");
    const desc = e.description || "Expense";
    tr.innerHTML = `<td>${escapeHtml(desc)}</td><td><span class="category-pill">${escapeHtml(e.category)}</span></td><td class="amount-cell">${money(e.amount)}</td><td><button class="delete-btn" data-id="${e.id}" aria-label="Delete expense">Delete</button></td>`;
    $("expenseRows").appendChild(tr);
  });
  renderChart(total);
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderChart(total){
  const groups = {};
  expenses.forEach(e=>groups[e.category]=(groups[e.category]||0)+e.amount);
  const entries = Object.entries(groups).sort((a,b)=>b[1]-a[1]);
  let start=0;
  const segments=entries.map(([name,value],i)=>{
    const end=start+(total ? value/total*100 : 0);
    const part=`${colors[i%colors.length]} ${start}% ${end}%`;
    start=end; return part;
  });
  $("donut").style.background = segments.length ? `conic-gradient(${segments.join(",")})` : "#e9eaf0";
  $("legend").innerHTML = entries.length ? entries.map(([name,value],i)=>`<div class="legend-item"><span class="legend-dot" style="background:${colors[i%colors.length]}"></span><span>${escapeHtml(name)}</span><strong>${Math.round(value/total*100)}%</strong></div>`).join("") : '<div class="empty-legend">Add expenses to see your breakdown.</div>';
}
$("expenseForm").addEventListener("submit",event=>{
  event.preventDefault();
  const amount=Number($("amount").value), category=$("category").value, description=$("description").value.trim();
  if(!Number.isFinite(amount)||amount<=0){$("formMessage").textContent="Please enter an amount greater than zero.";return;}
  if(!category){$("formMessage").textContent="Please choose a category.";return;}
  expenses.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2),amount,category,description,date:new Date().toISOString()});
  save(); render(); event.target.reset();
  $("formMessage").textContent="Expense added successfully!";
  setTimeout(()=>$("formMessage").textContent="",2500);
});
$("expenseRows").addEventListener("click",event=>{
  const button=event.target.closest("[data-id]");
  if(!button)return;
  expenses=expenses.filter(e=>e.id!==button.dataset.id);save();render();
});
render();
