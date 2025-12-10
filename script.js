// DOM elementlarini tanlab olish
document.addEventListener('DOMContentLoaded', function() {
    // Elementlarni tanlab olish
    const currentDateEl = document.getElementById('current-date');
    const totalAmountEl = document.getElementById('total-amount');
    const salesBodyEl = document.getElementById('sales-body');
    const emptyRowEl = document.getElementById('empty-row');
    const addBtn = document.getElementById('add-btn');
    const filterBtn = document.getElementById('filter-btn');
    const exportBtn = document.getElementById('export-btn');
    const clearBtn = document.getElementById('clear-btn');
    const filterOptionsEl = document.getElementById('filter-options');
    const filterTypeEl = document.getElementById('filter-type');
    const filterDateEl = document.getElementById('filter-date');
    
    // Ma'lumotlarni localStorage'dan olish yoki yangi massiv yaratish
    let sales = JSON.parse(localStorage.getItem('milkSales')) || [];
    let nextId = sales.length > 0 ? Math.max(...sales.map(s => s.id)) + 1 : 1;
    
    // Sana va vaqtni sozlash
    function updateDateTime() {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            timeZone: 'Asia/Tashkent'
        };
        currentDateEl.textContent = now.toLocaleDateString('uz-UZ', options);
    }
    
    // Jami miqdorlarni hisoblash
    function updateSummary() {
        const totalQuantity = sales.reduce((sum, sale) => sum + sale.quantity, 0);
        const totalSum = sales.reduce((sum, sale) => sum + (sale.quantity * sale.price), 0);
        const totalSales = sales.length;
        const avgPrice = totalSales > 0 ? Math.round(totalSum / totalQuantity) : 0;
        
        // Elementlarga qiymatlarni yozish
        document.getElementById('total-quantity').textContent = `${totalQuantity.toFixed(1)} L`;
        document.getElementById('total-sum').textContent = `${totalSum.toLocaleString('uz-UZ')} so'm`;
        document.getElementById('total-sales').textContent = totalSales;
        document.getElementById('avg-price').textContent = `${avgPrice.toLocaleString('uz-UZ')} so'm`;
        document.querySelector('#total-amount span').textContent = `${totalQuantity.toFixed(1)} L`;
    }
    
    // Sut turi nomini olish
    function getTypeName(type) {
        const types = {
            'sigir': 'Sigir suti',
            'echki': 'Echki suti',
            'qaymoq': 'Qaymoqli sut',
            'pasteriz': 'Pasterizatsiyalangan'
        };
        return types[type] || type;
    }
    
    // Sotuvlar jadvalini yangilash
    function renderSalesTable(filteredSales = sales) {
        // Jadval tarkibini tozalash
        salesBodyEl.innerHTML = '';
        
        // Agar ma'lumot bo'lmasa, bo'sh xabar ko'rsatish
        if (filteredSales.length === 0) {
            emptyRowEl.style.display = '';
            salesBodyEl.appendChild(emptyRowEl);
            return;
        }
        
        // Bo'sh xabarni yashirish
        emptyRowEl.style.display = 'none';
        
        // Har bir sotuv uchun qator yaratish
        filteredSales.forEach(sale => {
            const row = document.createElement('tr');
            const total = sale.quantity * sale.price;
            
            // Qator HTML'ni yaratish
            row.innerHTML = `
                <td>${sale.id}</td>
                <td>${sale.time}</td>
                <td>${sale.quantity} L</td>
                <td>${sale.price.toLocaleString('uz-UZ')} so'm</td>
                <td><strong>${total.toLocaleString('uz-UZ')} so'm</strong></td>
                <td>${sale.customer || 'Noma\'lum'}</td>
                <td>
                    <span class="type-badge ${sale.type}">
                        ${getTypeName(sale.type)}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="edit-btn" onclick="editSale(${sale.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="delete-btn" onclick="deleteSale(${sale.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            
            // Qatorni jadvalga qo'shish
            salesBodyEl.appendChild(row);
        });
    }
    
    // Yangi sotuv qo'shish
    function addSale() {
        // Inputlardan qiymatlarni olish
        const quantity = parseFloat(document.getElementById('quantity').value);
        const price = parseInt(document.getElementById('price').value);
        const customer = document.getElementById('customer').value.trim();
        const type = document.getElementById('type').value;
        const time = document.getElementById('time').value;
        
        // Validatsiya
        if (!quantity || quantity <= 0 || isNaN(quantity)) {
            alert('Iltimos, miqdorni to\'g\'ri kiriting!');
            document.getElementById('quantity').focus();
            return;
        }
        
        if (!price || price <= 0 || isNaN(price)) {
            alert('Iltimos, narxni to\'g\'ri kiriting!');
            document.getElementById('price').focus();
            return;
        }
        
        // Yangi sotuv obyektini yaratish
        const newSale = {
            id: nextId++,
            quantity,
            price,
            customer,
            type,
            time,
            date: new Date().toISOString().split('T')[0]
        };
        
        // Massivga qo'shish
        sales.push(newSale);
        
        // localStorage'ga saqlash
        localStorage.setItem('milkSales', JSON.stringify(sales));
        
        // Formani tozalash
        document.getElementById('quantity').value = '';
        document.getElementById('price').value = '';
        document.getElementById('customer').value = '';
        document.getElementById('time').value = '09:00';
        
        // Jadval va hisobotni yangilash
        updateSummary();
        renderSalesTable();
        
        // Muvaffaqiyatli animatsiya
        const originalText = addBtn.innerHTML;
        addBtn.innerHTML = '<i class="fas fa-check"></i> Saqlandi!';
        addBtn.style.background = '#4CAF50';
        
        setTimeout(() => {
            addBtn.innerHTML = originalText;
            addBtn.style.background = '';
        }, 1500);
    }
    
    // Sotuvni o'chirish
    window.deleteSale = function(id) {
        if (!confirm('Bu sotuvni o\'chirishni xohlaysizmi?')) {
            return;
        }
        
        // ID bo'yicha sotuvni topish va o'chirish
        sales = sales.filter(sale => sale.id !== id);
        
        // Yangilangan ma'lumotlarni saqlash
        localStorage.setItem('milkSales', JSON.stringify(sales));
        
        // Jadval va hisobotni yangilash
        updateSummary();
        renderSalesTable();
    }
    
    // Sotuvni tahrirlash
    window.editSale = function(id) {
        const sale = sales.find(s => s.id === id);
        if (!sale) return;
        
        // Formani ma'lumotlar bilan to'ldirish
        document.getElementById('quantity').value = sale.quantity;
        document.getElementById('price').value = sale.price;
        document.getElementById('customer').value = sale.customer;
        document.getElementById('type').value = sale.type;
        document.getElementById('time').value = sale.time;
        
        // Eski sotuvni o'chirish
        sales = sales.filter(s => s.id !== id);
        
        // Tugmani yangilash rejimiga o'tkazish
        const originalOnclick = addBtn.onclick;
        const originalText = addBtn.innerHTML;
        
        addBtn.innerHTML = '<i class="fas fa-sync"></i> Yangilash';
        addBtn.onclick = function() {
            // Yangilangan ma'lumotlarni olish
            sale.quantity = parseFloat(document.getElementById('quantity').value);
            sale.price = parseInt(document.getElementById('price').value);
            sale.customer = document.getElementById('customer').value.trim();
            sale.type = document.getElementById('type').value;
            sale.time = document.getElementById('time').value;
            
            // Validatsiya
            if (!sale.quantity || sale.quantity <= 0) {
                alert('Iltimos, miqdorni to\'g\'ri kiriting!');
                return;
            }
            
            if (!sale.price || sale.price <= 0) {
                alert('Iltimos, narxni to\'g\'ri kiriting!');
                return;
            }
            
            // Yangilangan sotuvni qo'shish
            sales.push(sale);
            localStorage.setItem('milkSales', JSON.stringify(sales));
            
            // Jadval va hisobotni yangilash
            updateSummary();
            renderSalesTable();
            
            // Formani tozalash
            document.getElementById('quantity').value = '';
            document.getElementById('price').value = '';
            document.getElementById('customer').value = '';
            document.getElementById('type').value = 'sigir';
            document.getElementById('time').value = '09:00';
            
            // Tugmani asl holatiga qaytarish
            addBtn.innerHTML = originalText;
            addBtn.onclick = originalOnclick;
            
            alert('Sotuv muvaffaqiyatli yangilandi!');
        };
    }
    
    // Filtrlash funksiyasi
    function applyFilter() {
        let filtered = sales;
        const type = filterTypeEl.value;
        const date = filterDateEl.value;
        
        if (type !== 'all') {
            filtered = filtered.filter(sale => sale.type === type);
        }
        
        if (date) {
            filtered = filtered.filter(sale => sale.date === date);
        }
        
        renderSalesTable(filtered);
    }
    
    // Excel ga eksport qilish
    function exportToExcel() {
        if (sales.length === 0) {
            alert('Eksport qilish uchun ma\'lumot yo\'q!');
            return;
        }
        
        // CSV ma'lumotlarini yaratish
        let csv = 'ID,Vaqt,Sana,Miqdor (L),Narx (so\'m),Summa (so\'m),Mijoz,Turi\n';
        
        sales.forEach(sale => {
            const total = sale.quantity * sale.price;
            const row = [
                sale.id,
                sale.time,
                sale.date,
                sale.quantity,
                sale.price,
                total,
                sale.customer || 'Noma\'lum',
                getTypeName(sale.type)
            ].join(',');
            csv += row + '\n';
        });
        
        // Faylni yuklab olish
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `sut_sotuvlari_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    // Barcha ma'lumotlarni tozalash
    function clearAllData() {
        if (!confirm('BARCHA ma\'lumotlarni o\'chirishni xohlaysizmi? Bu amalni bekor qilib bo\'lmaydi!')) {
            return;
        }
        
        sales = [];
        nextId = 1;
        localStorage.removeItem('milkSales');
        updateSummary();
        renderSalesTable();
        alert('Barcha ma\'lumotlar tozalandi!');
    }
    
    // Event listenerlarni qo'shish
    addBtn.addEventListener('click', addSale);
    
    filterBtn.addEventListener('click', () => {
        filterOptionsEl.classList.toggle('active');
    });
    
    filterTypeEl.addEventListener('change', applyFilter);
    filterDateEl.addEventListener('change', applyFilter);
    exportBtn.addEventListener('click', exportToExcel);
    clearBtn.addEventListener('click', clearAllData);
    
    // Enter tugmasi bilan qo'shish
    document.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const activeElement = document.activeElement;
            if (activeElement.tagName !== 'BUTTON' && 
                activeElement.tagName !== 'TEXTAREA') {
                addSale();
            }
        }
    });
    
    // Namuna ma'lumotlarni qo'shish (faqat birinchi marta)
    if (sales.length === 0) {
        const today = new Date().toISOString().split('T')[0];
        const sampleData = [
            { id: 1, quantity: 2.5, price: 8000, customer: "Ali Valiyev", type: "sigir", time: "08:30", date: today },
            { id: 2, quantity: 1.0, price: 10000, customer: "Malika Sobirova", type: "echki", time: "09:15", date: today },
            { id: 3, quantity: 3.0, price: 7500, customer: "", type: "sigir", time: "10:45", date: today },
            { id: 4, quantity: 0.5, price: 12000, customer: "Javlon Abdullayev", type: "qaymoq", time: "11:20", date: today }
        ];
        
        sales = sampleData;
        nextId = 5;
        localStorage.setItem('milkSales', JSON.stringify(sales));
    }
    
    // Dastlabki yuklash
    updateDateTime();
    updateSummary();
    renderSalesTable();
    
    // Har 1 daqiqada vaqtni yangilash
    setInterval(updateDateTime, 60000);
});