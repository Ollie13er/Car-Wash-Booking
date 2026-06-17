// Initialize data storage
let bookings = JSON.parse(localStorage.getItem('carWashBookings')) || [];
let selectedSlot = null;
let selectedDate = null;

// Time slots available per day (9 AM to 5 PM, hourly)
const AVAILABLE_TIMES = [
    '09:00 - 10:00',
    '10:00 - 11:00',
    '11:00 - 12:00',
    '12:00 - 01:00 PM',
    '01:00 - 02:00 PM',
    '02:00 - 03:00 PM',
    '03:00 - 04:00 PM',
    '04:00 - 05:00 PM'
];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    populateSaturdays();
    generateQRCode();
    displayBookings();
    setupEventListeners();
});

// Populate Saturday dates for next 3 months
function populateSaturdays() {
    const select = document.getElementById('saturday-select');
    const today = new Date();
    const saturdays = [];

    // Find all Saturdays for the next 3 months
    for (let i = 0; i < 90; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        if (date.getDay() === 6) { // 6 = Saturday
            saturdays.push(date);
        }
    }

    // Add options to select
    saturdays.forEach(date => {
        const option = document.createElement('option');
        const dateStr = date.toISOString().split('T')[0];
        option.value = dateStr;
        option.textContent = date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        select.appendChild(option);
    });
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('saturday-select').addEventListener('change', function() {
        selectedDate = this.value;
        selectedSlot = null;
        displayTimeSlots();
    });

    document.getElementById('book-btn').addEventListener('click', bookSlot);

    // Modal close button
    document.querySelector('.close').addEventListener('click', closeModal);
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('confirmation-modal');
        if (event.target == modal) {
            closeModal();
        }
    });
}

// Display available time slots for selected date
function displayTimeSlots() {
    const slotsContainer = document.getElementById('time-slots');
    slotsContainer.innerHTML = '';

    if (!selectedDate) {
        slotsContainer.innerHTML = '<p class="select-date-msg">Select a Saturday to see available slots</p>';
        return;
    }

    AVAILABLE_TIMES.forEach(time => {
        const slot = document.createElement('div');
        slot.className = 'time-slot';
        slot.textContent = time;

        // Check if slot is booked
        const isBooked = bookings.some(b => b.date === selectedDate && b.time === time);

        if (isBooked) {
            slot.classList.add('unavailable');
            slot.textContent += ' ❌ BOOKED';
        } else {
            slot.addEventListener('click', () => selectSlot(slot, time));
        }

        slotsContainer.appendChild(slot);
    });
}

// Select a time slot
function selectSlot(element, time) {
    // Remove previous selection
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.classList.remove('selected');
    });

    // Add selection to clicked slot
    element.classList.add('selected');
    selectedSlot = time;
}

// Book the slot
function bookSlot() {
    // Validate all fields
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const car = document.getElementById('car').value.trim();
    const service = document.querySelector('input[name="service"]:checked').value;

    if (!name) {
        alert('Please enter your name');
        return;
    }
    if (!phone) {
        alert('Please enter your phone number');
        return;
    }
    if (!email) {
        alert('Please enter your email');
        return;
    }
    if (!car) {
        alert('Please enter your car model');
        return;
    }
    if (!selectedDate) {
        alert('Please select a Saturday');
        return;
    }
    if (!selectedSlot) {
        alert('Please select a time slot');
        return;
    }

    // Check if slot is still available
    if (bookings.some(b => b.date === selectedDate && b.time === selectedSlot)) {
        alert('This slot is no longer available. Please select another.');
        displayTimeSlots();
        return;
    }

    // Get service price
    const servicePrices = {
        exterior: '$25',
        interior: '$30',
        both: '$45'
    };
    const serviceNames = {
        exterior: 'Exterior',
        interior: 'Interior',
        both: 'Both (Interior + Exterior)'
    };

    // Create booking
    const booking = {
        id: Date.now(),
        date: selectedDate,
        time: selectedSlot,
        name: name,
        phone: phone,
        email: email,
        car: car,
        service: service,
        servicePrice: servicePrices[service],
        serviceName: serviceNames[service],
        bookedAt: new Date().toLocaleString()
    };

    // Save booking
    bookings.push(booking);
    localStorage.setItem('carWashBookings', JSON.stringify(bookings));

    // Show confirmation
    showConfirmation(booking);

    // Reset form
    resetForm();
    displayTimeSlots();
    displayBookings();
}

// Show confirmation modal
function showConfirmation(booking) {
    const modal = document.getElementById('confirmation-modal');
    const details = document.getElementById('confirmation-details');

    const dateObj = new Date(booking.date);
    const formattedDate = dateObj.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    details.innerHTML = `
        <p><span class="label">Name:</span> ${booking.name}</p>
        <p><span class="label">Phone:</span> ${booking.phone}</p>
        <p><span class="label">Email:</span> ${booking.email}</p>
        <p><span class="label">Car:</span> ${booking.car}</p>
        <p><span class="label">Service:</span> ${booking.serviceName} - ${booking.servicePrice}</p>
        <p><span class="label">Date:</span> ${formattedDate}</p>
        <p><span class="label">Time:</span> ${booking.time}</p>
    `;

    modal.style.display = 'block';
}

// Close modal
function closeModal() {
    document.getElementById('confirmation-modal').style.display = 'none';
}

// Reset form
function resetForm() {
    document.getElementById('name').value = '';
    document.getElementById('phone').value = '';
    document.getElementById('email').value = '';
    document.getElementById('car').value = '';
    document.getElementById('saturday-select').value = '';
    document.querySelector('input[name="service"]').checked = true;
    selectedSlot = null;
    selectedDate = null;
    document.getElementById('time-slots').innerHTML = '<p class="select-date-msg">Select a Saturday to see available slots</p>';
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.classList.remove('selected');
    });
}

// Display all bookings
function displayBookings() {
    const bookingsList = document.getElementById('bookings-list');

    if (bookings.length === 0) {
        bookingsList.innerHTML = '<p class="no-bookings">No bookings yet</p>';
        return;
    }

    // Sort bookings by date and time
    const sortedBookings = [...bookings].sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        if (dateA.getTime() !== dateB.getTime()) {
            return dateA - dateB;
        }
        return AVAILABLE_TIMES.indexOf(a.time) - AVAILABLE_TIMES.indexOf(b.time);
    });

    bookingsList.innerHTML = sortedBookings.map(booking => {
        const dateObj = new Date(booking.date);
        const formattedDate = dateObj.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });

        return `
            <div class="booking-card">
                <h3>${booking.name}</h3>
                <p><span class="label">📅 Date:</span> ${formattedDate}</p>
                <p><span class="label">🕐 Time:</span> ${booking.time}</p>
                <p><span class="label">🚗 Car:</span> ${booking.car}</p>
                <p><span class="label">🌊 Service:</span> ${booking.serviceName}</p>
                <p><span class="label">💰 Price:</span> ${booking.servicePrice}</p>
                <p><span class="label">📞 Phone:</span> ${booking.phone}</p>
                <p style="font-size: 0.85em; color: #999; margin-top: 10px;">Booked: ${booking.bookedAt}</p>
            </div>
        `;
    }).join('');
}

// Generate QR code
function generateQRCode() {
    const qrcodeContainer = document.getElementById('qrcode');
    qrcodeContainer.innerHTML = ''; // Clear previous QR code

    // Get the current page URL
    const pageUrl = window.location.href;

    // Generate QR code
    new QRCode(qrcodeContainer, {
        text: pageUrl,
        width: 250,
        height: 250,
        colorDark: '#0066ff',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
    });
}
