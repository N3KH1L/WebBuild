// Application State
let selectedLocker = null;
let selectedDuration = null;
let selectedPayment = null;
let currentFloor = 4;
let lockers = [];

// Locker Data (matching the React version)
const LOCKER_FLOORS = {
  4: [
    { name: "Section A", start: 401, end: 430, section: "A" },
    { name: "Section B", start: 431, end: 485, section: "B" }
  ],
  5: [
    { name: "Section A", start: 501, end: 515, section: "A" },
    { name: "Section B", start: 516, end: 579, section: "B" },
    { name: "Section C", start: 580, end: 603, section: "C" },
    { name: "Section D", start: 604, end: 653, section: "D" },
    { name: "Section E", start: 654, end: 673, section: "E" },
    { name: "Section F", start: 674, end: 703, section: "F" },
    { name: "Section G", start: 704, end: 733, section: "G" }
  ],
  6: [
    { name: "Section A", start: 800, end: 835, section: "A" },
    { name: "Section B", start: 836, end: 871, section: "B" }
  ]
};

const DURATION_PRICES = {
  1: 5,
  2: 10,
  3: 15
};

// Utility Functions
function showPage(pageId) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });
  
  // Show selected page
  document.getElementById(pageId).classList.add('active');
}

function showToast(title, description, variant = 'default') {
  const toast = document.getElementById('toast');
  const titleElement = document.getElementById('toast-title');
  const descriptionElement = document.getElementById('toast-description');
  
  titleElement.textContent = title;
  descriptionElement.textContent = description;
  
  // Apply variant styling
  if (variant === 'destructive') {
    toast.style.borderColor = 'hsl(0, 84.2%, 60.2%)';
    toast.style.backgroundColor = 'hsl(0, 84.2%, 98%)';
    titleElement.style.color = 'hsl(0, 84.2%, 30%)';
  } else {
    toast.style.borderColor = 'hsl(0, 0%, 89.8%)';
    toast.style.backgroundColor = 'white';
    titleElement.style.color = 'hsl(0, 0%, 15%)';
  }
  
  toast.classList.remove('hidden');
  toast.classList.add('show');
  
  // Auto hide after 5 seconds
  setTimeout(() => {
    hideToast();
  }, 5000);
}

function hideToast() {
  const toast = document.getElementById('toast');
  toast.classList.remove('show');
  setTimeout(() => {
    toast.classList.add('hidden');
  }, 300);
}

// API Functions (simulated)
async function fetchLockers() {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Generate mock locker data based on LOCKER_FLOORS
  const mockLockers = [];
  
  Object.entries(LOCKER_FLOORS).forEach(([floor, sections]) => {
    sections.forEach(section => {
      for (let i = section.start; i <= section.end; i++) {
        // Randomly make some lockers occupied (about 30%)
        const isOccupied = Math.random() < 0.3;
        mockLockers.push({
          id: `locker-${i}`,
          number: i,
          floor: parseInt(floor),
          section: section.section,
          isOccupied: isOccupied ? 'true' : 'false'
        });
      }
    });
  });
  
  return mockLockers;
}

async function createBooking(bookingData) {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Simulate successful booking
  console.log('Creating booking:', bookingData);
  
  return {
    success: true,
    message: `Locker ${bookingData.lockerNumber} has been successfully booked! Check your email for the receipt.`
  };
}

// Locker Grid Functions
function showLoadingState() {
  const loadingElement = document.getElementById('locker-loading');
  const sectionsElement = document.getElementById('locker-sections');
  
  // Generate loading skeleton
  const skeletonHTML = Array.from({ length: 40 }, (_, i) => 
    `<div class="aspect-square bg-gray-200 rounded-lg animate-pulse min-h-[44px]"></div>`
  ).join('');
  
  loadingElement.innerHTML = `
    <div class="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 sm:gap-3">
      ${skeletonHTML}
    </div>
  `;
  
  loadingElement.classList.remove('hidden');
  sectionsElement.classList.add('hidden');
}

function hideLoadingState() {
  const loadingElement = document.getElementById('locker-loading');
  const sectionsElement = document.getElementById('locker-sections');
  
  loadingElement.classList.add('hidden');
  sectionsElement.classList.remove('hidden');
}

function renderLockerGrid() {
  const sectionsElement = document.getElementById('locker-sections');
  const floorSections = LOCKER_FLOORS[currentFloor] || [];
  const floorLockers = lockers.filter(locker => locker.floor === currentFloor);
  
  const sectionsHTML = floorSections.map(section => {
    const sectionLockersHTML = [];
    
    for (let i = section.start; i <= section.end; i++) {
      const locker = floorLockers.find(l => l.number === i);
      const isOccupied = locker?.isOccupied === 'true';
      const isSelected = selectedLocker === i;
      
      let className = 'locker-btn ';
      if (isOccupied) {
        className += 'occupied';
      } else if (isSelected) {
        className += 'selected';
      } else {
        className += 'available';
      }
      
      sectionLockersHTML.push(`
        <button 
          class="${className}"
          data-locker="${i}"
          ${isOccupied ? 'disabled' : ''}
        >
          ${i}
        </button>
      `);
    }
    
    return `
      <div>
        <h4 class="text-sm font-medium text-gray-500 mb-3">
          ${section.name}: ${section.start}-${section.end}
        </h4>
        <div class="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 sm:gap-3">
          ${sectionLockersHTML.join('')}
        </div>
      </div>
    `;
  }).join('');
  
  sectionsElement.innerHTML = sectionsHTML;
  
  // Add event listeners to locker buttons
  document.querySelectorAll('.locker-btn.available, .locker-btn.selected').forEach(button => {
    button.addEventListener('click', (e) => {
      const lockerNumber = parseInt(e.target.dataset.locker);
      selectLocker(lockerNumber);
    });
  });
}

function selectLocker(lockerNumber) {
  selectedLocker = lockerNumber;
  updateSelectedLockerDisplay();
  updateBookNowButton();
  renderLockerGrid(); // Re-render to update selection
}

function updateSelectedLockerDisplay() {
  const display = document.getElementById('selected-locker-display');
  display.textContent = selectedLocker ? `Locker ${selectedLocker}` : 'None Selected';
}

function updateBookNowButton() {
  const button = document.getElementById('book-now-btn');
  
  if (selectedLocker) {
    button.disabled = false;
    button.className = 'w-full bg-blue-500 hover:bg-blue-600 text-white py-4 rounded-xl font-semibold text-base min-h-[50px] transition-all duration-300 active:scale-95';
    button.innerHTML = `
      Book Locker ${selectedLocker}
      <i data-lucide="arrow-right" class="ml-2" style="width: 16px; height: 16px;"></i>
    `;
    lucide.createIcons(); // Re-render icons
  } else {
    button.disabled = true;
    button.className = 'w-full bg-gray-300 text-gray-500 py-4 rounded-xl font-semibold text-base min-h-[50px] transition-all duration-300';
    button.textContent = 'Select a Locker First';
  }
}

// Floor Tab Functions
function setupFloorTabs() {
  document.querySelectorAll('.floor-tab').forEach(tab => {
    tab.addEventListener('click', (e) => {
      const floor = parseInt(e.target.dataset.floor);
      selectFloor(floor);
    });
  });
}

function selectFloor(floor) {
  currentFloor = floor;
  
  // Update tab appearance
  document.querySelectorAll('.floor-tab').forEach(tab => {
    tab.classList.remove('active');
  });
  document.querySelector(`.floor-tab[data-floor="${floor}"]`).classList.add('active');
  
  // Re-render locker grid
  renderLockerGrid();
}

// Payment Page Functions
function goToPayment() {
  if (!selectedLocker) {
    showToast('Invalid Locker', 'Please select a locker from the main page.', 'destructive');
    return;
  }
  
  // Update payment page with selected locker
  document.getElementById('payment-locker-number').textContent = selectedLocker;
  document.getElementById('payment-selected-locker').textContent = `Locker ${selectedLocker}`;
  
  // Reset form state
  selectedDuration = null;
  selectedPayment = null;
  updatePaymentForm();
  
  showPage('payment-page');
}

function updatePaymentForm() {
  // Update duration buttons
  document.querySelectorAll('.duration-btn').forEach(btn => {
    const duration = parseInt(btn.dataset.duration);
    if (duration === selectedDuration) {
      btn.classList.add('selected');
    } else {
      btn.classList.remove('selected');
    }
  });
  
  // Update payment buttons
  document.querySelectorAll('.payment-btn').forEach(btn => {
    const payment = btn.dataset.payment;
    if (payment === selectedPayment) {
      btn.classList.add('selected');
    } else {
      btn.classList.remove('selected');
    }
  });
  
  // Update total cost display
  const totalCostDiv = document.getElementById('total-cost');
  const totalAmount = document.getElementById('total-amount');
  const totalDescription = document.getElementById('total-description');
  
  if (selectedDuration) {
    const price = DURATION_PRICES[selectedDuration];
    totalAmount.textContent = `€${price}`;
    totalDescription.textContent = `${selectedDuration === 1 ? '1 year' : `${selectedDuration} years`} rental for locker ${selectedLocker}`;
    totalCostDiv.classList.remove('hidden');
  } else {
    totalCostDiv.classList.add('hidden');
  }
  
  // Update submit button
  const submitBtn = document.getElementById('submit-booking');
  const canSubmit = selectedDuration && selectedPayment;
  
  if (canSubmit) {
    submitBtn.disabled = false;
    submitBtn.className = 'w-full bg-blue-500 hover:bg-blue-600 text-white py-4 rounded-xl font-semibold text-lg min-h-[56px] transition-all duration-300';
    submitBtn.textContent = `Complete Booking - €${DURATION_PRICES[selectedDuration]}`;
  } else {
    submitBtn.disabled = true;
    submitBtn.className = 'w-full bg-gray-300 text-gray-500 py-4 rounded-xl font-semibold text-lg min-h-[56px] transition-all duration-300';
    submitBtn.textContent = 'Complete All Sections Above';
  }
}

function setupPaymentForm() {
  // Duration selection
  document.querySelectorAll('.duration-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const duration = parseInt(e.currentTarget.dataset.duration);
      selectedDuration = duration;
      updatePaymentForm();
    });
  });
  
  // Payment method selection
  document.querySelectorAll('.payment-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const payment = e.currentTarget.dataset.payment;
      selectedPayment = payment;
      updatePaymentForm();
    });
  });
  
  // Form submission
  document.getElementById('booking-form').addEventListener('submit', handleFormSubmit);
}

function handleFormSubmit(e) {
  e.preventDefault();
  
  if (!selectedDuration) {
    showToast('Select Duration', 'Please choose how long you want to rent the locker.', 'destructive');
    return;
  }
  
  if (!selectedPayment) {
    showToast('Select Payment Method', 'Please choose your payment method.', 'destructive');
    return;
  }
  
  const formData = new FormData(e.target);
  const bookingData = {
    name: formData.get('name'),
    class: formData.get('class'),
    email: formData.get('email'),
    lockerNumber: selectedLocker,
    duration: selectedDuration,
    paymentMethod: selectedPayment,
    totalCost: DURATION_PRICES[selectedDuration]
  };
  
  // Validate required fields
  if (!bookingData.name || !bookingData.class || !bookingData.email) {
    showToast('Missing Information', 'Please fill in all required fields.', 'destructive');
    return;
  }
  
  // Show payment simulation
  showPaymentSimulation(bookingData);
}

// Payment Simulation Functions
function showPaymentSimulation(bookingData) {
  const modal = document.getElementById('payment-modal');
  const mobilepayContent = document.getElementById('mobilepay-content');
  const cashpayContent = document.getElementById('cashpay-content');
  
  // Update payment amount displays
  document.querySelectorAll('.payment-amount').forEach(el => {
    el.textContent = bookingData.totalCost;
  });
  
  document.querySelectorAll('.cash-locker-number').forEach(el => {
    el.textContent = bookingData.lockerNumber;
  });
  
  // Show appropriate payment content
  if (bookingData.paymentMethod === 'mobilepay') {
    mobilepayContent.classList.add('active');
    cashpayContent.classList.remove('active');
    resetMobilePaySteps();
  } else {
    cashpayContent.classList.add('active');
    mobilepayContent.classList.remove('active');
  }
  
  modal.classList.remove('hidden');
  
  // Store booking data for completion
  modal.bookingData = bookingData;
}

function resetMobilePaySteps() {
  document.querySelectorAll('#mobilepay-content .payment-step').forEach(step => {
    step.classList.remove('active');
  });
  document.querySelector('#mobilepay-content .payment-step[data-step="start"]').classList.add('active');
}

function startPaymentProcessing() {
  // Switch to processing step
  document.querySelectorAll('#mobilepay-content .payment-step').forEach(step => {
    step.classList.remove('active');
  });
  document.querySelector('#mobilepay-content .payment-step[data-step="processing"]').classList.add('active');
  
  // Start countdown
  let countdown = 5;
  const countdownElement = document.getElementById('countdown');
  
  const timer = setInterval(() => {
    countdownElement.textContent = `${countdown}s`;
    countdown--;
    
    if (countdown < 0) {
      clearInterval(timer);
      showPaymentSuccess();
    }
  }, 1000);
}

function showPaymentSuccess() {
  // Switch to success step
  document.querySelectorAll('#mobilepay-content .payment-step').forEach(step => {
    step.classList.remove('active');
  });
  document.querySelector('#mobilepay-content .payment-step[data-step="success"]').classList.add('active');
  
  // Complete booking after 2 seconds
  setTimeout(() => {
    completeBooking();
  }, 2000);
}

async function completeBooking() {
  const modal = document.getElementById('payment-modal');
  const bookingData = modal.bookingData;
  
  try {
    const result = await createBooking(bookingData);
    
    if (result.success) {
      // Hide modal
      modal.classList.add('hidden');
      
      // Update success page
      document.getElementById('success-locker-number').textContent = bookingData.lockerNumber;
      
      // Show success page
      showPage('success-page');
      
      // Show success toast
      showToast('Booking Confirmed!', result.message);
      
      // Mark locker as occupied
      const locker = lockers.find(l => l.number === bookingData.lockerNumber);
      if (locker) {
        locker.isOccupied = 'true';
      }
      
      // Reset selection
      selectedLocker = null;
      updateSelectedLockerDisplay();
      updateBookNowButton();
      renderLockerGrid();
    }
  } catch (error) {
    showToast('Booking Failed', 'Something went wrong. Please try again.', 'destructive');
    modal.classList.add('hidden');
  }
}

function hidePaymentModal() {
  document.getElementById('payment-modal').classList.add('hidden');
}

// Navigation Functions
function setupNavigation() {
  // Book now button
  document.getElementById('book-now-btn').addEventListener('click', goToPayment);
  
  // Back to lockers buttons
  document.getElementById('back-to-lockers').addEventListener('click', () => showPage('home-page'));
  document.getElementById('success-back-to-lockers').addEventListener('click', () => showPage('home-page'));
  document.getElementById('book-another').addEventListener('click', () => showPage('home-page'));
  
  // Payment simulation buttons
  document.getElementById('simulate-payment').addEventListener('click', startPaymentProcessing);
  document.getElementById('cancel-payment').addEventListener('click', hidePaymentModal);
  document.getElementById('understand-cash').addEventListener('click', completeBooking);
  document.getElementById('cancel-cash').addEventListener('click', hidePaymentModal);
  
  // Toast close button
  document.getElementById('toast-close').addEventListener('click', hideToast);
}

// Initialize Application
async function initializeApp() {
  console.log('Initializing Ressu Lockers app...');
  
  // Initialize Lucide icons
  lucide.createIcons();
  
  // Setup navigation
  setupNavigation();
  
  // Setup floor tabs
  setupFloorTabs();
  
  // Setup payment form
  setupPaymentForm();
  
  // Show loading state
  showLoadingState();
  
  try {
    // Fetch lockers data
    lockers = await fetchLockers();
    console.log('Loaded lockers:', lockers.length);
    
    // Hide loading and render grid
    hideLoadingState();
    renderLockerGrid();
    
    // Update displays
    updateSelectedLockerDisplay();
    updateBookNowButton();
    
  } catch (error) {
    console.error('Failed to load lockers:', error);
    hideLoadingState();
    showToast('Loading Error', 'Failed to load locker data. Please refresh the page.', 'destructive');
  }
}

// Start the application when DOM is ready
document.addEventListener('DOMContentLoaded', initializeApp);