document.addEventListener('DOMContentLoaded', () => {
    // =================================================================
    //  INICIO: GESTIÓN DE DATOS (BASE DE DATOS LOCAL)
    // =================================================================
    let occupiedSeatsByDate = {};
    let salesHistory = {};
    let frequentClients = [];
    let activeBranch = 'Ciudad Victoria';
    const branches = ['Ciudad Victoria', 'Soto la Marina', 'Monterrey'];

    function saveData() {
        try {
            localStorage.setItem('salesApp_occupiedSeats', JSON.stringify(occupiedSeatsByDate));
            localStorage.setItem('salesApp_salesHistory', JSON.stringify(salesHistory));
            localStorage.setItem('salesApp_frequentClients', JSON.stringify(frequentClients));
            localStorage.setItem('salesApp_activeBranch', activeBranch);
        } catch (e) {
            console.error("Error al guardar datos en localStorage:", e);
        }
    }
    
    function loadData() {
        try {
            const storedSeats = localStorage.getItem('salesApp_occupiedSeats');
            const storedHistory = localStorage.getItem('salesApp_salesHistory');
            const storedClients = localStorage.getItem('salesApp_frequentClients');
            const storedBranch = localStorage.getItem('salesApp_activeBranch');

            if (storedHistory && storedClients && storedSeats && storedBranch) {
                occupiedSeatsByDate = JSON.parse(storedSeats);
                salesHistory = JSON.parse(storedHistory);
                frequentClients = JSON.parse(storedClients);
                activeBranch = storedBranch;
                 // Asegurarse de que la estructura de salesHistory es correcta
                branches.forEach(branch => {
                    if (!salesHistory[branch]) {
                        salesHistory[branch] = { boletos: [], negocio: [], renta: [], paqueteria: [] };
                    }
                });
            } else {
                initializeMockData(); // Primera vez que se carga o se limpió el storage
                saveData();
            }
        } catch(e) {
             console.error("Error al cargar o parsear datos de localStorage. Reiniciando con datos de prueba.", e);
             initializeMockData();
             saveData();
        }
    }
    
    function initializeMockData() {
        frequentClients = [
            { id: 'C-837462', name: 'Ana Torres', dob: '1995-03-15', phone: '8341234567' },
            { id: 'C-910283', name: 'Carlos Garcia', dob: '1988-11-22', phone: '8349876543' },
            { id: 'C-112358', name: 'Sofia Hernandez', dob: '2001-07-01', phone: '8345551234' }
        ];
        const todayStr = '2025-08-31';
        
        branches.forEach(branch => {
             salesHistory[branch] = { boletos: [], negocio: [], renta: [], paqueteria: [] };
        });
        
        salesHistory['Ciudad Victoria'].boletos.push({ 
            folio: 'B-556789', date: todayStr, passenger: 'Ana Torres', 
            route: 'CIUDAD VICTORIA a SOTO LA MARINA', amount: 360, status: 'Vendido' 
        });
        occupiedSeatsByDate[`Ciudad Victoria_victoria-slm_${todayStr}`] = {
            5: 'Ana Torres', 6: 'Ana Torres', 12: 'Viajero Ocasional', 25: 'Viajero Ocasional'
        };
        salesHistory['Ciudad Victoria'].paqueteria.push({
            folio: 'P-123456', registrationDate: '2025-08-30', origin: 'Ciudad Victoria',
            destination: 'Soto la Marina', remitente: 'Empresa A', destinatario: 'Juan Perez',
            destinatario_telefono: '8331112233', estimatedArrival: '2025-08-31', actualArrival: '',
            status: 'En Tránsito', receivedBy: '', amount: 150
        });
        salesHistory['Soto la Marina'].paqueteria.push({
            folio: 'P-789012', registrationDate: '2025-08-29', origin: 'Soto la Marina',
            destination: 'Ciudad Victoria', remitente: 'Maria Lopez', destinatario: 'Pedro Ramirez',
            destinatario_telefono: '8341112244', estimatedArrival: '2025-08-30', actualArrival: '',
            status: 'En Sucursal', receivedBy: '', amount: 200
        });
        activeBranch = 'Ciudad Victoria';
    }
    // =================================================================
    //  FIN: GESTIÓN DE DATOS
    // =================================================================

    // --- ELEMENTOS DEL DOM ---
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page-content');
    const dashboardRentaEl = document.getElementById('dashboard-renta-ban');
    const dashboardClientesEl = document.getElementById('dashboard-nuevos-clientes');
    const dashboardPaqueteriaEl = document.getElementById('dashboard-paqueteria');
    const rentaForm = document.getElementById('renta-form');


    // --- RENDERIZADO Y NAVEGACIÓN ---
    function showPage(pageId) {
        pages.forEach(page => page.classList.remove('active'));
        document.getElementById(pageId).classList.add('active');
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${pageId}`) {
                link.classList.add('active');
            }
        });
    }

    navLinks.forEach(link => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            const pageId = link.getAttribute('href').substring(1);
            showPage(pageId);
        });
    });

    document.querySelectorAll('.content').forEach(content => {
        const firstTabLink = content.querySelector('.horizontal-menu .tab-link');
        if (firstTabLink) {
            firstTabLink.classList.add('active');
            const firstTabContentId = firstTabLink.getAttribute('onclick').match(/'([^']+)'/)[1];
            content.querySelector(`#${firstTabContentId}`).classList.add('active');
        }
    });

     // --- LÓGICA DEL DASHBOARD ---
    function updateDashboard() {
        let totalRenta = 0;
        let totalPaqueteria = 0;
        branches.forEach(branch => {
            if (salesHistory[branch]) {
                totalRenta += salesHistory[branch].renta.reduce((sum, sale) => sum + sale.amount, 0);
                totalPaqueteria += salesHistory[branch].paqueteria.length;
            }
        });

        dashboardRentaEl.textContent = `$${totalRenta.toLocaleString()}`;
        dashboardClientesEl.textContent = `+${frequentClients.length}`;
        dashboardPaqueteriaEl.textContent = totalPaqueteria;
    }

    rentaForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const clientName = document.getElementById('renta-cliente').value;
        if (!clientName) { alert('Ingrese nombre del cliente'); return; }

        const newRenta = { folio: `R-${Date.now().toString().slice(-6)}`, date: new Date().toISOString().slice(0, 10), client: clientName, amount: 3200 };
        salesHistory[activeBranch].renta.push(newRenta);
        saveData();
        updateDashboard();
        renderHistoryTables();
        alert('Renta registrada con éxito!');
        rentaForm.reset();
    });
    
    // --- LÓGICA DE CLIENTES ---
    const clientForm = document.getElementById('client-registration-form');
    const clientsTableBody = document.getElementById('clients-table-body');
    const clientDatalist = document.getElementById('client-list');
    const buscarClienteInput = document.getElementById('buscar-cliente');

    function renderClientsTable() {
        clientsTableBody.innerHTML = '';
        [...frequentClients].reverse().forEach(client => {
            const row = document.createElement('tr');
            row.innerHTML = `<td>${client.id}</td><td>${client.name}</td><td>${client.phone}</td>`;
            clientsTableBody.appendChild(row);
        });
    }

    function renderClientDatalist() {
        clientDatalist.innerHTML = '';
        frequentClients.forEach(client => {
            const option = document.createElement('option');
            option.value = client.name;
            clientDatalist.appendChild(option);
        });
    }

    function handleClientRegistration(form) {
        const name = form.querySelector('input[type="text"]').value.trim();
        const dob = form.querySelector('input[type="date"]').value;
        const phone = form.querySelector('input[type="tel"]').value.trim();

        if (!name || !dob || !phone) {
            alert('Todos los campos son obligatorios.');
            return null;
        }

        const newClient = {
            id: `C-${Date.now().toString().slice(-6)}`,
            name: name,
            dob: dob,
            phone: phone
        };
        frequentClients.push(newClient);
        saveData();
        updateDashboard();
        renderClientsTable();
        renderClientDatalist();
        form.reset();
        return newClient;
    }

    clientForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleClientRegistration(clientForm);
        alert('¡Cliente registrado con éxito!');
    });
    
    // --- LÓGICA DE PUNTO DE VENTA ---
    const rutaSelect = document.getElementById('ruta-viaje');
    const horaSelect = document.getElementById('hora-boleto');
    const fechaInput = document.getElementById('fecha-boleto');
    const horarios = {
        'victoria-slm': ['08:00am', '11:00am', '01:50pm', '04:30pm', '05:50pm'],
        'slm-victoria': ['06:00am', '07:30am', '10:30am', '01:30pm', '04:20pm']
    };
    
    function actualizarHorarios() {
        const rutaSeleccionada = rutaSelect.value;
        const horasDisponibles = horarios[rutaSeleccionada] || [];
        horaSelect.innerHTML = '';
        horasDisponibles.forEach(hora => {
            const option = document.createElement('option');
            option.value = hora;
            option.textContent = hora;
            horaSelect.appendChild(option);
        });
    }

    rutaSelect.addEventListener('change', actualizarHorarios);
    
    // --- LÓGICA DEL MODAL DE ASIENTOS ---
    const openSeatModalBtn = document.getElementById('open-seat-modal');
    const closeSeatModalBtn = document.getElementById('close-seat-modal');
    const confirmSeatsBtn = document.getElementById('confirm-seats-btn');
    const seatModalOverlay = document.getElementById('seat-selection-modal');
    const busLayout = document.getElementById('bus-layout');
    const seatCounter = document.getElementById('seat-counter');
    const cantidadInput = document.getElementById('cantidad-boletos');
    const ventaBoletosForm = document.getElementById('venta-boletos-form');
    const seatTooltip = document.getElementById('seat-tooltip');
    
    const totalSeats = 40;
    
    function renderSeats() {
        busLayout.innerHTML = ''; 
        const tripKey = `${activeBranch}_${rutaSelect.value}_${fechaInput.value}`;
        const currentOccupiedSeatsData = occupiedSeatsByDate[tripKey] || {};

        for (let i = 1; i <= totalSeats; i++) {
            const seat = document.createElement('div');
            seat.classList.add('seat');
            seat.dataset.seatNumber = i;
            seat.innerText = i;
            if (currentOccupiedSeatsData[i]) {
                seat.classList.add('occupied');
                seat.dataset.passengerName = currentOccupiedSeatsData[i];
            } else {
                seat.classList.add('available');
            }
            if (i % 4 === 2) {
                seat.style.marginRight = '20px';
            }
            busLayout.appendChild(seat);
        }
    }

    function updateSeatCount() {
        const selectedSeats = busLayout.querySelectorAll('.seat.selected');
        seatCounter.innerText = `Asientos seleccionados: ${selectedSeats.length}`;
        cantidadInput.value = selectedSeats.length;
    }

    openSeatModalBtn.addEventListener('click', () => {
        if (!fechaInput.value) {
            alert('Por favor, selecciona una fecha para el viaje.');
            return;
        }
        renderSeats();
        seatModalOverlay.classList.add('active');
    });

    closeSeatModalBtn.addEventListener('click', () => seatModalOverlay.classList.remove('active'));
    confirmSeatsBtn.addEventListener('click', () => seatModalOverlay.classList.remove('active'));
    
    busLayout.addEventListener('click', (e) => {
        const seat = e.target;
        if (seat.classList.contains('seat') && seat.classList.contains('available')) {
            seat.classList.toggle('selected');
            updateSeatCount();
        }
    });

    busLayout.addEventListener('mouseover', (e) => {
        const seat = e.target;
        if (seat.classList.contains('seat') && seat.classList.contains('occupied')) {
            const passengerName = seat.dataset.passengerName;
            seatTooltip.textContent = `Pasajero: ${passengerName}`;
            const rect = seat.getBoundingClientRect();
            seatTooltip.style.left = `${rect.left + rect.width / 2}px`;
            seatTooltip.style.top = `${rect.top - 35}px`;
            seatTooltip.style.display = 'block';
        }
    });

    busLayout.addEventListener('mouseout', (e) => {
        if (e.target.classList.contains('seat')) {
            seatTooltip.style.display = 'none';
        }
    });
    
    // --- LÓGICA DEL MODAL DE COBRO Y TICKETS ---
    const confirmarVentaBtn = document.getElementById('confirmar-venta-btn');
    const paymentModalOverlay = document.getElementById('payment-modal');
    const closePaymentModalBtn = document.getElementById('close-payment-modal');
    const cancelPaymentBtn = document.getElementById('cancel-payment-btn');
    const processPaymentBtn = document.getElementById('process-payment-btn');
    const paymentTotalEl = document.getElementById('payment-total');
    const paymentMethodRadios = document.querySelectorAll('input[name="payment-method"]');
    const efectivoFields = document.getElementById('efectivo-fields');
    const referenciaFields = document.getElementById('referencia-fields');
    const montoRecibidoInput = document.getElementById('monto-recibido');
    const cambioRegresarEl = document.getElementById('cambio-regresar');
    const ticketOptionModal = document.getElementById('ticket-option-modal');
    const closeTicketOptionBtn = document.getElementById('close-ticket-option-modal');
    const printTicketBtn = document.getElementById('print-ticket-btn');
    const whatsappTicketBtn = document.getElementById('whatsapp-ticket-btn');
    const ticketPreviewArea = document.getElementById('ticket-preview-area');
    
    const PRECIO_BOLETO = 180;
    let totalAPagar = 0;
    let currentTicketData = null;

    confirmarVentaBtn.addEventListener('click', () => {
        if(parseInt(cantidadInput.value) === 0) {
            alert('Por favor, selecciona al menos un asiento.');
            return;
        }
        if(!buscarClienteInput.value.trim()) {
            alert('Por favor, busca o registra un cliente.');
            buscarClienteInput.focus();
            return;
        }
        totalAPagar = parseInt(cantidadInput.value) * PRECIO_BOLETO;
        paymentTotalEl.textContent = `$${totalAPagar.toFixed(2)}`;
        paymentModalOverlay.classList.add('active');
        montoRecibidoInput.value = '';
        cambioRegresarEl.textContent = 'Cambio a regresar: $0.00';
        document.querySelector('input[name="payment-method"][value="efectivo"]').checked = true;
        efectivoFields.style.display = 'block';
        referenciaFields.style.display = 'none';
    });
    
    function closePaymentModal() { paymentModalOverlay.classList.remove('active'); }
    closePaymentModalBtn.addEventListener('click', closePaymentModal);
    cancelPaymentBtn.addEventListener('click', closePaymentModal);
    
    paymentMethodRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            efectivoFields.style.display = e.target.value === 'efectivo' ? 'block' : 'none';
            referenciaFields.style.display = e.target.value !== 'efectivo' ? 'block' : 'none';
        });
    });

    montoRecibidoInput.addEventListener('input', () => {
        const recibido = parseFloat(montoRecibidoInput.value) || 0;
        const cambio = recibido - totalAPagar;
        if (cambio >= 0) {
            cambioRegresarEl.textContent = `Cambio a regresar: $${cambio.toFixed(2)}`;
            cambioRegresarEl.style.color = 'var(--success-color)';
        } else {
            cambioRegresarEl.textContent = `Faltan: $${Math.abs(cambio).toFixed(2)}`;
            cambioRegresarEl.style.color = 'var(--danger-color)';
        }
    });

    processPaymentBtn.addEventListener('click', () => {
        const selectedSeatsNodes = busLayout.querySelectorAll('.seat.selected');
        if (selectedSeatsNodes.length === 0) return;

        const tripKey = `${activeBranch}_${rutaSelect.value}_${fechaInput.value}`;
        if (!occupiedSeatsByDate[tripKey]) { occupiedSeatsByDate[tripKey] = {}; }

        const passengerName = buscarClienteInput.value;
        const newlyBookedSeats = [];
        selectedSeatsNodes.forEach(seatNode => {
            const seatNumber = parseInt(seatNode.dataset.seatNumber);
            newlyBookedSeats.push(seatNumber);
            occupiedSeatsByDate[tripKey][seatNumber] = passengerName;
        });

        const routeText = rutaSelect.options[rutaSelect.selectedIndex].text;
        const date = fechaInput.value;
        const time = horaSelect.value;
        const folio = `B-${Date.now().toString().slice(-6)}`;
        
        salesHistory[activeBranch].boletos.push({ folio, date, passenger: passengerName, route: routeText, amount: totalAPagar, status: 'Vendido' });
        saveData();
        renderHistoryTables();

        currentTicketData = { folio, passengerName, routeText, date, time, newlyBookedSeats, totalAPagar };

        closePaymentModal();
        ticketOptionModal.classList.add('active');
    });

    function generateTicketHTML(isDigital = false) {
         if (!currentTicketData) return '';
        const { folio, passengerName, routeText, date, time, newlyBookedSeats, totalAPagar } = currentTicketData;

        if(isDigital) {
            return `
            <div id="digital-ticket" style="font-family:'Roboto',sans-serif;background:white;width:320px;box-shadow:0 10px 30px rgba(0,0,0,0.1);border-radius:10px;overflow:hidden; border: 1px solid #ddd;"> 
                <div style="background-color:#222B3D;color:white;padding:20px;display:flex;align-items:center;justify-content:space-between"> 
                    <h2 style="margin:0;font-size:1.1em">Pase de Abordar</h2> 
                    <p style="margin:0;font-size:0.8em;font-weight:700;">ATorres</p>
                </div>
                <div style="padding:20px">
                    <div style="text-align:center;margin-bottom:15px">
                        <span style="font-size:0.8em;color:#888">Pasajero</span> 
                        <h3 style="margin:5px 0;font-size:1.3em">${passengerName.toUpperCase()}</h3>
                    </div>
                    <div style="display:grid;grid-template-columns:1fr 1fr;gap:15px;border-top:1px solid #eee;border-bottom:1px solid #eee;padding:15px 0;font-size:0.9em;">
                        <div><span style="font-size:0.8em;color:#888;display:block">Ruta</span><p style="margin:2px 0;font-weight:700">${routeText}</p></div>
                        <div><span style="font-size:0.8em;color:#888;display:block">Fecha</span><p style="margin:2px 0;font-weight:700">${date}</p></div>
                        <div><span style="font-size:0.8em;color:#888;display:block">Hora</span><p style="margin:2px 0;font-weight:700">${time}</p></div>
                        <div><span style="font-size:0.8em;color:#888;display:block">Asiento(s)</span><p style="margin:2px 0;font-weight:700">${newlyBookedSeats.join(', ')}</p></div>
                    </div>
                    <div style="text-align:center;padding:15px 0 10px 0">
                        <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${folio}" alt="QR Code" style="width:110px;height:110px">
                    </div>
                </div>
                <div style="font-size:0.8em;text-align:center;color:#888;padding:0 20px 20px">Gracias por su preferencia. ¡Buen viaje!</div>
            </div>`;
        }

        return `<html><head><title>Boleto - ${folio}</title><style>body{font-family:'Courier New',monospace;margin:20px}.ticket{border:2px dashed #333;padding:15px;max-width:400px;margin:auto}.header{text-align:center;border-bottom:1px solid #333;padding-bottom:10px}.header h2,.header p{margin:0}.details{margin-top:15px}.details p{margin:5px 0}.details strong{display:inline-block;width:100px}.footer{text-align:center;margin-top:20px;font-size:.8em}</style></head><body><div class="ticket"><div class="header"><h2>ATorres</h2><p>Boleto de Pasajero</p></div><div class="details"><p><strong>Folio:</strong> ${folio}</p><p><strong>Pasajero:</strong> ${passengerName.toUpperCase()}</p><p><strong>Ruta:</strong> ${routeText}</p><p><strong>Fecha:</strong> ${date}</p><p><strong>Hora:</strong> ${time}</p><p><strong>Asiento(s):</strong> ${newlyBookedSeats.join(', ')}</p><p><strong>Total:</strong> $${totalAPagar.toFixed(2)}</p></div><div class="footer">¡Gracias por su preferencia! Buen viaje.</div></div></body></html>`;
    }

    printTicketBtn.addEventListener('click', () => {
        const ticketHTML = generateTicketHTML(false);
        const ticketWindow = window.open('', 'PRINT', 'height=600,width=800');
        ticketWindow.document.write(ticketHTML);
        ticketWindow.document.close();
        ticketWindow.focus();
        ticketWindow.print();
        finalizeSale();
    });

    closeTicketOptionBtn.addEventListener('click', finalizeSale);
    
    whatsappTicketBtn.addEventListener('click', () => {
        const ticketHTML = generateTicketHTML(true);
        ticketPreviewArea.innerHTML = ticketHTML;
        const ticketNode = document.getElementById('digital-ticket');

        html2canvas(ticketNode, { scale: 2, useCORS: true }).then(canvas => {
            // 1. Generate and Download PDF
            const { jsPDF } = window.jspdf;
            const pdf = new jsPDF({
                orientation: 'p',
                unit: 'px',
                format: [canvas.width, canvas.height]
            });
            pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, canvas.width, canvas.height);
            pdf.save(`Boleto-${currentTicketData.folio}.pdf`);

            // 2. Open WhatsApp
            const client = frequentClients.find(c => c.name === currentTicketData.passengerName);
            if (client && client.phone) {
                const message = encodeURIComponent(`Hola ${client.name}, te enviamos tu pase de abordar digital.`);
                const whatsappUrl = `https://wa.me/52${client.phone}?text=${message}`;
                window.open(whatsappUrl, '_blank');
                alert("Se ha descargado el PDF del boleto. Adjúntalo al chat de WhatsApp que se abrirá a continuación.");
            } else {
                alert("No se encontró el número de teléfono de este cliente. Se ha descargado el PDF del boleto.");
            }
            
            finalizeSale();
        });
    });

    // --- LÓGICA DE PAQUETERÍA ---
    const paqueteriaForm = document.getElementById('paqueteria-form');
    const paqOrigenInput = document.getElementById('paq-origen');
    const paqFechaLlegadaInput = document.getElementById('paq-fecha-llegada');
    
    function updatePaqueteriaForm() {
        paqOrigenInput.value = activeBranch;
    }

    paqueteriaForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const folio = `P-${Date.now().toString().slice(-6)}`;
        const today = new Date().toISOString().slice(0, 10);
        const newPackage = {
            folio: folio,
            registrationDate: today,
            origin: paqOrigenInput.value,
            destination: document.getElementById('paq-destino').value,
            remitente: document.getElementById('paq-remitente').value,
            destinatario: document.getElementById('paq-destinatario').value,
            destinatario_telefono: document.getElementById('paq-destinatario-telefono').value,
            estimatedArrival: paqFechaLlegadaInput.value,
            actualArrival: '',
            status: 'En Tránsito',
            receivedBy: '',
            amount: parseFloat(document.getElementById('paq-costo').value) || 0
        };

        salesHistory[newPackage.origin].paqueteria.push(newPackage);
        saveData();
        updateDashboard();
        renderHistoryTables();
        renderPackageManagementTable();
        filterPackagesToSendAndReceive();
        alert('Envío registrado con éxito!');
        paqueteriaForm.reset();
        updatePaqueteriaForm();
        setAppDate(); // Reset date after submission
    });

    function filterPackagesToSendAndReceive() {
        const toSend = salesHistory[activeBranch].paqueteria.filter(p => p.status !== 'Entregado');
        let allPackages = [];
        branches.forEach(branch => { allPackages = allPackages.concat(salesHistory[branch].paqueteria); });
        const toReceive = allPackages.filter(p => p.destination === activeBranch && p.status !== 'Entregado');
        
        const sendTbody = document.getElementById('paquetes-a-enviar-tbody');
        sendTbody.innerHTML = '';
        toSend.forEach(p => {
            const row = document.createElement('tr');
            row.innerHTML = `<td>${p.folio}</td><td>${p.destination}</td><td>${p.destinatario}</td><td class="status-${p.status.replace(' ', '-')}">${p.status}</td>`;
            sendTbody.appendChild(row);
        });

        const receiveTbody = document.getElementById('paquetes-a-entregar-tbody');
        receiveTbody.innerHTML = '';
        toReceive.forEach(p => {
            const row = document.createElement('tr');
            const statusOptions = ['En Tránsito', 'En Sucursal', 'Entregado', 'Cancelado']
                .map(s => `<option value="${s}" ${s === p.status ? 'selected' : ''}>${s}</option>`).join('');
            row.innerHTML = `<td>${p.folio}</td><td>${p.origin}</td><td>${p.remitente}</td><td><select class="status-select" data-folio="${p.folio}">${statusOptions}</select></td>`;
            receiveTbody.appendChild(row);
        });
    }
    
    // --- LÓGICA DEL HISTORIAL Y GESTIÓN ---
    const historyTableBodies = {
        boletos: document.querySelector('#historial-boletos-tbody'),
        negocio: document.querySelector('#historial-negocio-tbody'),
        renta: document.querySelector('#historial-renta-tbody'),
        paqueteria: document.querySelector('#historial-paqueteria-tbody')
    };
    const gestionPaquetesTbody = document.getElementById('gestion-paquetes-tbody');

    function renderHistoryTables() {
        const currentBranchHistory = salesHistory[activeBranch];
        historyTableBodies.boletos.innerHTML = '';
        [...currentBranchHistory.boletos].reverse().forEach(sale => {
            const row = document.createElement('tr');
            row.innerHTML = `<td>${sale.folio}</td><td>${sale.date}</td><td>${sale.passenger}</td><td>${sale.route}</td><td>$${sale.amount.toFixed(2)}</td>`;
            historyTableBodies.boletos.appendChild(row);
        });
        historyTableBodies.paqueteria.innerHTML = '';
         [...currentBranchHistory.paqueteria].reverse().forEach(sale => {
            const row = document.createElement('tr');
            row.innerHTML = `<td>${sale.folio}</td><td>${sale.registrationDate}</td><td>${sale.remitente}</td><td>${sale.destinatario}</td><td>$${sale.amount.toFixed(2)}</td>`;
            historyTableBodies.paqueteria.appendChild(row);
        });
    }

    function renderPackageManagementTable() {
        gestionPaquetesTbody.innerHTML = '';
        let allPackages = [];
        branches.forEach(branch => { allPackages = allPackages.concat(salesHistory[branch].paqueteria); });
        
        const relatedPackages = allPackages.filter(p => p.origin === activeBranch || p.destination === activeBranch);

        [...relatedPackages].reverse().forEach(sale => {
            const row = document.createElement('tr');
            const statusOptions = ['En Tránsito', 'En Sucursal', 'Entregado', 'Cancelado']
                .map(s => `<option value="${s}" ${s === sale.status ? 'selected' : ''}>${s}</option>`).join('');
            
            row.innerHTML = `
                <td>${sale.folio}</td>
                <td>${sale.registrationDate}</td>
                <td>${sale.origin}</td>
                <td>${sale.destination}</td>
                <td><select class="status-select" data-folio="${sale.folio}">${statusOptions}</select></td>
                <td>${sale.actualArrival || 'Pendiente'}</td>
                <td>${sale.receivedBy || 'N/A'}</td>
            `;
            gestionPaquetesTbody.appendChild(row);
        });
    }

    function handlePackageStatusChange(e) {
        if (!e.target.classList.contains('status-select')) return;
        
        const folio = e.target.dataset.folio;
        const newStatus = e.target.value;
        let pkg = null;
        for (const branch of branches) {
            const found = salesHistory[branch].paqueteria.find(p => p.folio === folio);
            if(found) { pkg = found; break; }
        }

        if (pkg) {
            if (newStatus === 'Entregado' && pkg.status !== 'Entregado') {
                openDeliveryModal(pkg);
            } else {
                pkg.status = newStatus;
                saveData();
                renderPackageManagementTable();
                filterPackagesToSendAndReceive();
            }
        }
    }
    
    gestionPaquetesTbody.addEventListener('change', handlePackageStatusChange);
    document.getElementById('paquetes-a-entregar-tbody').addEventListener('change', handlePackageStatusChange);


    // --- LÓGICA MODAL NUEVO CLIENTE ---
    const newClientModal = document.getElementById('new-client-modal');
    const openNewClientBtn = document.getElementById('open-new-client-modal');
    const closeNewClientBtn = document.getElementById('close-new-client-modal');
    const cancelNewClientBtn = document.getElementById('cancel-new-client-btn');
    const saveNewClientBtn = document.getElementById('save-new-client-btn');
    const newClientModalForm = document.getElementById('new-client-modal-form');

    openNewClientBtn.addEventListener('click', () => newClientModal.classList.add('active'));
    closeNewClientBtn.addEventListener('click', () => newClientModal.classList.remove('active'));
    cancelNewClientBtn.addEventListener('click', () => newClientModal.classList.remove('active'));
    
    saveNewClientBtn.addEventListener('click', () => {
        const newClient = handleClientRegistration(newClientModalForm);
        if (newClient) {
            buscarClienteInput.value = newClient.name;
            newClientModal.classList.remove('active');
        }
    });

    // --- LÓGICA MODAL DE ENTREGA Y FIRMA ---
    const deliveryModal = document.getElementById('delivery-confirmation-modal');
    const closeDeliveryBtn = document.getElementById('close-delivery-modal');
    const cancelDeliveryBtn = document.getElementById('cancel-delivery-btn');
    const confirmDeliveryBtn = document.getElementById('confirm-delivery-btn');
    const receiverNameInput = document.getElementById('receiver-name');
    const signaturePadCanvas = document.getElementById('signature-pad');
    const ctx = signaturePadCanvas.getContext('2d');
    let drawing = false;
    let currentPackageFolio = null;

    function openDeliveryModal(pkg) {
        currentPackageFolio = pkg.folio;
        deliveryModal.classList.add('active');
        ctx.clearRect(0, 0, signaturePadCanvas.width, signaturePadCanvas.height);
        receiverNameInput.value = '';
    }
    
    function closeDeliveryModal() { deliveryModal.classList.remove('active'); }
    closeDeliveryBtn.addEventListener('click', closeDeliveryModal);
    cancelDeliveryBtn.addEventListener('click', closeDeliveryModal);

    function getMousePos(canvas, evt) {
        const rect = canvas.getBoundingClientRect();
        return { x: evt.clientX - rect.left, y: evt.clientY - rect.top };
    }

    signaturePadCanvas.addEventListener('mousedown', (e) => {
        drawing = true;
        const pos = getMousePos(signaturePadCanvas, e);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
    });
    signaturePadCanvas.addEventListener('mouseup', () => drawing = false);
    signaturePadCanvas.addEventListener('mousemove', (e) => {
        if (!drawing) return;
        const pos = getMousePos(signaturePadCanvas, e);
        ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.strokeStyle = 'var(--primary-bg)';
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    });

    const deliveryReceiptOptionModal = document.getElementById('delivery-receipt-option-modal');

    confirmDeliveryBtn.addEventListener('click', () => {
        const receiverName = receiverNameInput.value.trim();
        if (!receiverName) { alert('Debe ingresar el nombre de quien recibe.'); return; }
        
        let pkg = null;
        for (const branch of branches) {
            const found = salesHistory[branch].paqueteria.find(p => p.folio === currentPackageFolio);
            if(found) { pkg = found; break; }
        }

        if(pkg) {
            pkg.status = 'Entregado';
            pkg.receivedBy = receiverName;
            pkg.actualArrival = new Date().toISOString().slice(0, 10);
            pkg.signature = signaturePadCanvas.toDataURL();
            saveData();
            
            renderPackageManagementTable();
            filterPackagesToSendAndReceive();
            closeDeliveryModal();
            deliveryReceiptOptionModal.classList.add('active');
        }
    });

    // --- LÓGICA MODAL OPCIÓN COMPROBANTE DE ENTREGA ---
    const closeDeliveryReceiptBtn = document.getElementById('close-delivery-receipt-modal');
    const printReceiptBtn = document.getElementById('print-receipt-btn');
    const whatsappReceiptBtn = document.getElementById('whatsapp-receipt-btn');
    
    function generateDeliveryReceiptHTML(pkg, isDigital = false) {
         const signatureStyle = isDigital 
            ? "width:150px;border-bottom:1px solid #333;margin:10px auto;display:block;"
            : "width:200px;border-bottom:1px solid #333;margin-top:5px";
        return `<div id="receipt-${pkg.folio}" style="font-family:'Roboto',sans-serif;width:350px;border:1px solid #ddd;padding:15px;background:white; border-radius:10px;">
            <div style="text-align:center;border-bottom:1px solid #eee;padding-bottom:10px;margin-bottom:15px;"><h2>ATorres Paquetería</h2><p style="margin:0;font-size:0.9em;color:#555">Comprobante de Entrega</p></div>
            <div style="font-size:0.9em;"><p style="margin:5px 0;"><strong style="display:inline-block;width:120px">Folio:</strong> ${pkg.folio}</p><p style="margin:5px 0;"><strong style="display:inline-block;width:120px">Fecha Entrega:</strong> ${pkg.actualArrival}</p><p style="margin:5px 0;"><strong style="display:inline-block;width:120px">Origen:</strong> ${pkg.origin}</p><p style="margin:5px 0;"><strong style="display:inline-block;width:120px">Destino:</strong> ${pkg.destination}</p><p style="margin:5px 0;"><strong style="display:inline-block;width:120px">Recibió:</strong> ${pkg.receivedBy.toUpperCase()}</p>
            <div style="text-align:center;"><p style="margin:15px 0 5px 0;"><strong>Firma:</strong></p><img src="${pkg.signature}" alt="Firma" style="${signatureStyle}"></div></div>
            <div style="text-align:center;margin-top:20px;font-size:.8em;color:#888">Paquete entregado con éxito.</div></div>`;
    }
    
    printReceiptBtn.addEventListener('click', () => {
        let pkg = null;
         for (const branch of branches) {
            const found = salesHistory[branch].paqueteria.find(p => p.folio === currentPackageFolio);
            if(found) { pkg = found; break; }
        }

        if (pkg) {
            const receiptHTML = `<html><head><title>Comprobante ${pkg.folio}</title></head><body>${generateDeliveryReceiptHTML(pkg, false)}</body></html>`;
            const printWindow = window.open('', 'PRINT');
            printWindow.document.write(receiptHTML);
            printWindow.document.close();
            printWindow.focus();
            printWindow.print();
        }
        finalizePackageDelivery();
    });

    closeDeliveryReceiptBtn.addEventListener('click', finalizePackageDelivery);
    
    whatsappReceiptBtn.addEventListener('click', () => {
        let pkg = null;
        for (const branch of branches) {
            const found = salesHistory[branch].paqueteria.find(p => p.folio === currentPackageFolio);
            if(found) { pkg = found; break; }
        }

        if(pkg) {
            const receiptHTML = generateDeliveryReceiptHTML(pkg, true);
            ticketPreviewArea.innerHTML = receiptHTML;
            const receiptNode = document.getElementById(`receipt-${pkg.folio}`);
            
            html2canvas(receiptNode, {scale: 2, useCORS: true}).then(canvas => {
                const { jsPDF } = window.jspdf;
                const pdf = new jsPDF({ orientation: 'p', unit: 'px', format: [canvas.width, canvas.height] });
                pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, canvas.width, canvas.height);
                pdf.save(`Comprobante-${pkg.folio}.pdf`);
                
                const message = encodeURIComponent(`Hola ${pkg.destinatario}, te confirmamos la entrega del paquete con folio ${pkg.folio}.`);
                const whatsappUrl = `https://wa.me/52${pkg.destinatario_telefono}?text=${message}`;
                window.open(whatsappUrl, '_blank');
                alert('Se ha descargado el PDF del comprobante. Adjúntalo al chat de WhatsApp que se abrirá.');
            });
        }
        finalizePackageDelivery();
    });

    // --- LÓGICA DEL CHOFER Y ESCÁNER QR ---
    const startScanBtn = document.getElementById('start-scan-btn');
    const scannerContainer = document.getElementById('scanner-container');
    const scannerVideo = document.getElementById('scanner-video');
    const scannerResult = document.getElementById('scanner-result');
    let mediaStream = null;

    function validateTicket(folio) {
        let allTickets = [];
        Object.values(salesHistory).forEach(branchHistory => {
            allTickets = allTickets.concat(branchHistory.boletos);
        });
        const ticket = allTickets.find(t => t.folio === folio);

        if (ticket) {
            scannerResult.innerHTML = `
                <i class="fas fa-check-circle"></i> <strong>Acceso Permitido</strong><br>
                Folio: ${ticket.folio}<br>
                Pasajero: ${ticket.passenger}<br>
                Ruta: ${ticket.route}
            `;
            scannerResult.className = 'success';
        } else {
            scannerResult.innerHTML = `
                <i class="fas fa-times-circle"></i> <strong>Boleto Inválido</strong><br>
                El folio "${folio}" no fue encontrado en el sistema.
            `;
            scannerResult.className = 'error';
        }
        scannerResult.style.display = 'block';
    }

    function stopScan() {
        if (mediaStream) {
            mediaStream.getTracks().forEach(track => track.stop());
            mediaStream = null;
        }
        scannerContainer.style.display = 'none';
        startScanBtn.innerHTML = '<i class="fas fa-qrcode"></i> Escanear QR de Pasajero';
        startScanBtn.disabled = false;
    }

    function tick() {
        if (scannerVideo.readyState === scannerVideo.HAVE_ENOUGH_DATA && mediaStream) {
            const canvas = document.createElement('canvas');
            canvas.width = scannerVideo.videoWidth;
            canvas.height = scannerVideo.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(scannerVideo, 0, 0, canvas.width, canvas.height);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
                inversionAttempts: "dontInvert",
            });

            if (code) {
                stopScan();
                validateTicket(code.data);
                return;
            }
        }
        if (mediaStream) {
            requestAnimationFrame(tick);
        }
    }

    startScanBtn.addEventListener('click', async () => {
        if (mediaStream) {
            stopScan();
            return;
        }

        scannerResult.style.display = 'none';
        scannerResult.className = '';
        scannerContainer.style.display = 'block';
        startScanBtn.innerHTML = '<i class="fas fa-stop-circle"></i> Detener Escáner';
        startScanBtn.disabled = true;

        try {
            mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            scannerVideo.srcObject = mediaStream;
            scannerVideo.setAttribute("playsinline", true);
            scannerVideo.play();
            startScanBtn.disabled = false;
            requestAnimationFrame(tick);
        } catch (err) {
            console.error("Error accessing camera: ", err);
            scannerResult.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error al acceder a la cámara. Revisa los permisos.';
            scannerResult.className = 'error';
            scannerResult.style.display = 'block';
            stopScan();
        }
    });

    // --- LÓGICA DE CONFIGURACIÓN ---
    const configForm = document.getElementById('config-form');
    const activeBranchSelect = document.getElementById('active-branch');

    configForm.addEventListener('submit', (e) => {
        e.preventDefault();
        activeBranch = activeBranchSelect.value;
        saveData();
        updatePaqueteriaForm();
        renderHistoryTables();
        renderPackageManagementTable();
        filterPackagesToSendAndReceive();
        alert(`Configuración guardada. Sucursal activa: ${activeBranch}`);
    });
    
    // --- INICIALIZACIÓN DE LA APP ---
    function setAppDate() {
        const today = new Date(); // Use current date for a live app
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        fechaInput.value = `${year}-${month}-${day}`;
        
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowYear = tomorrow.getFullYear();
        const tomorrowMonth = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const tomorrowDay = String(tomorrow.getDate()).padStart(2, '0');
        paqFechaLlegadaInput.value = `${tomorrowYear}-${tomorrowMonth}-${tomorrowDay}`;
    }
    
    function finalizeSale() {
        ticketOptionModal.classList.remove('active');
        ventaBoletosForm.reset();
        cantidadInput.value = '0';
        actualizarHorarios();
        setAppDate();
        currentTicketData = null;
    }

    function finalizePackageDelivery() {
        deliveryReceiptOptionModal.classList.remove('active');
        currentPackageFolio = null;
    }

    // Flujo de inicialización principal
    loadData();
    setAppDate();
    activeBranchSelect.value = activeBranch;
    updateDashboard();
    renderHistoryTables();
    renderPackageManagementTable();
    updatePaqueteriaForm();
    filterPackagesToSendAndReceive();
    renderClientDatalist();
    renderClientsTable();
    actualizarHorarios();
});

function showTab(clickedLink, tabId) {
    const tabContainer = clickedLink.closest('.content');
    tabContainer.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    tabContainer.querySelectorAll('.horizontal-menu .tab-link').forEach(link => link.classList.remove('active'));
    tabContainer.querySelector(`#${tabId}`).classList.add('active');
    clickedLink.classList.add('active');
}




const raffleForm = document.getElementById('raffleForm');
const messageDiv = document.getElementById('message');

raffleForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const ticketNumber = document.getElementById('ticketNumber').value;

    try {
        const response = await fetch('/api/buy-ticket', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, ticketNumber })
        });

        const data = await response.json();

        if (response.ok) {
            messageDiv.textContent = data.message;
            messageDiv.style.color = 'green';
            raffleForm.reset(); // Clear the form
        } else {
            messageDiv.textContent = `Error: ${data.error}`;
            messageDiv.style.color = 'red';
        }
    } catch (error) {
        console.error('Error:', error);
        messageDiv.textContent = 'An error occurred. Please try again.';
        messageDiv.style.color = 'red';
    }
});
