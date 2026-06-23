document.addEventListener('DOMContentLoaded', () => {
  // --- Yarn Palette Swatches ---
  const swatches = document.querySelectorAll('.swatch');
  const label = document.getElementById('swatchLabel');
  const root = document.documentElement.style;

  swatches.forEach(s => {
    s.addEventListener('click', () => {
      swatches.forEach(o => o.classList.remove('active'));
      s.classList.add('active');
      const color = s.getAttribute('data-color');
      const accentSoft = s.getAttribute('data-accent-soft') || '#F3CBD2';
      root.setProperty('--accent', color);
      root.setProperty('--accent-soft', accentSoft);
      label.textContent = s.getAttribute('data-name');
    });
  });

  // --- Shopping Cart Logic ---
  let cart = JSON.parse(localStorage.getItem('crochet_cart')) || [];

  const cartToggleBtn = document.getElementById('cartToggleBtn');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartItemsContainer = document.getElementById('cartItems');
  const cartCountBadge = document.getElementById('cartCount');
  const cartSubtotalEl = document.getElementById('cartSubtotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');

  // Open/Close Cart
  function toggleCart() {
    cartDrawer.classList.toggle('open');
    cartOverlay.classList.toggle('open');
  }

  if (cartToggleBtn) cartToggleBtn.addEventListener('click', toggleCart);
  if (closeCartBtn) closeCartBtn.addEventListener('click', toggleCart);
  if (cartOverlay) cartOverlay.addEventListener('click', toggleCart);

  // Show Toast Message
  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<span>✨</span> ${message}`;
    
    // Add toast container if it doesn't exist
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    
    container.appendChild(toast);
    
    // Trigger slide-up fade-in
    setTimeout(() => toast.classList.add('show'), 50);
    
    // Auto remove after 2.5s
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 2500);
  }

  // Update Cart UI
  function updateCart() {
    localStorage.setItem('crochet_cart', JSON.stringify(cart));
    
    // Update Badge
    const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
    if (cartCountBadge) cartCountBadge.textContent = totalCount;

    // Render Items
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Your basket is empty. Add some handmade joy! 🧶</p>';
      if (cartSubtotalEl) cartSubtotalEl.textContent = '₹0';
      if (checkoutBtn) checkoutBtn.style.display = 'none';
      return;
    }

    if (checkoutBtn) checkoutBtn.style.display = 'flex';
    cartItemsContainer.innerHTML = '';
    let subtotal = 0;

    cart.forEach(item => {
      const itemTotal = item.price * item.qty;
      subtotal += itemTotal;

      const itemEl = document.createElement('div');
      itemEl.className = 'cart-item';
      itemEl.innerHTML = `
        <img class="cart-item-img" src="${item.image}" alt="${item.name}">
        <div class="cart-item-details">
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-price">₹${item.price}</div>
          <div class="cart-item-qty-actions">
            <button class="qty-btn minus" data-id="${item.id}">-</button>
            <span class="qty-val">${item.qty}</span>
            <button class="qty-btn plus" data-id="${item.id}">+</button>
            <button class="remove-item-btn" data-id="${item.id}" title="Remove item">🗑</button>
          </div>
        </div>
      `;
      cartItemsContainer.appendChild(itemEl);
    });

    if (cartSubtotalEl) cartSubtotalEl.textContent = `₹${subtotal}`;
    
    // Add Event Listeners for Qty and Remove
    const plusBtns = cartItemsContainer.querySelectorAll('.qty-btn.plus');
    const minusBtns = cartItemsContainer.querySelectorAll('.qty-btn.minus');
    const removeBtns = cartItemsContainer.querySelectorAll('.remove-item-btn');

    plusBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const item = cart.find(x => x.id === id);
        if (item) {
          item.qty++;
          updateCart();
        }
      });
    });

    minusBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const item = cart.find(x => x.id === id);
        if (item) {
          item.qty--;
          if (item.qty <= 0) {
            cart = cart.filter(x => x.id !== id);
          }
          updateCart();
        }
      });
    });

    removeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        cart = cart.filter(x => x.id !== id);
        updateCart();
      });
    });
  }

  // Add to Cart Action
  function addToCart(id, name, price, image) {
    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
      existingItem.qty++;
    } else {
      cart.push({ id, name, price, image, qty: 1 });
    }
    updateCart();
    showToast(`${name} added to your basket!`);
  }

  // --- Checkout Modal Logic ---
  const checkoutOverlay = document.getElementById('checkoutOverlay');
  const checkoutModal = document.getElementById('checkoutModal');
  const closeCheckoutBtn = document.getElementById('closeCheckoutBtn');
  const shippingForm = document.getElementById('shippingForm');
  const cardForm = document.getElementById('cardForm');
  const upiForm = document.getElementById('upiForm');
  
  const stepDetails = document.getElementById('stepDetails');
  const stepPayment = document.getElementById('stepPayment');
  const stepProcessing = document.getElementById('stepProcessing');
  const stepSuccess = document.getElementById('stepSuccess');
  
  const backToDetailsBtn = document.getElementById('backToDetailsBtn');
  const btnCodSubmit = document.getElementById('btnCodSubmit');
  const btnBankSubmit = document.getElementById('btnBankSubmit');
  const btnSuccessWhatsapp = document.getElementById('btnSuccessWhatsapp');
  const btnVerifyUpi = document.getElementById('btnVerifyUpi');
  
  const checkoutSummaryItems = document.getElementById('checkoutSummaryItems');
  const summarySubtotal = document.getElementById('summarySubtotal');
  const summaryTotal = document.getElementById('summaryTotal');
  const successOrderId = document.getElementById('successOrderId');
  
  let checkoutData = {
    customer: {},
    paymentMethod: 'card',
    orderId: ''
  };

  let upiVerified = false;
  let qrTimerInterval = null;

  // Open Checkout
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) return;
      
      // Close Cart Drawer
      if (cartDrawer) cartDrawer.classList.remove('open');
      if (cartOverlay) cartOverlay.classList.remove('open');
      
      // Open Checkout Modal
      if (checkoutOverlay) checkoutOverlay.classList.add('open');
      if (checkoutModal) checkoutModal.classList.add('open');
      
      // Populate order summary
      renderCheckoutSummary();
      
      // Request browser notification permissions
      if (typeof Notification !== 'undefined') {
        Notification.requestPermission();
      }
      
      // Reset steps
      showCheckoutStep('details');
    });
  }

  // Close Checkout
  function closeCheckout() {
    if (checkoutOverlay) checkoutOverlay.classList.remove('open');
    if (checkoutModal) checkoutModal.classList.remove('open');
    // Clear interval if active
    if (qrTimerInterval) clearInterval(qrTimerInterval);
  }

  if (closeCheckoutBtn) closeCheckoutBtn.addEventListener('click', closeCheckout);
  if (checkoutOverlay) checkoutOverlay.addEventListener('click', closeCheckout);

  // Switch steps
  function showCheckoutStep(step) {
    if (stepDetails) stepDetails.classList.remove('active');
    if (stepPayment) stepPayment.classList.remove('active');
    if (stepProcessing) stepProcessing.classList.remove('active');
    if (stepSuccess) stepSuccess.classList.remove('active');

    if (step === 'details') {
      if (stepDetails) stepDetails.classList.add('active');
    } else if (step === 'payment') {
      if (stepPayment) stepPayment.classList.add('active');
      startQrTimer();
    } else if (step === 'processing') {
      if (stepProcessing) stepProcessing.classList.add('active');
    } else if (step === 'success') {
      if (stepSuccess) stepSuccess.classList.add('active');
    }
  }

  // Render summary inside checkout modal
  function renderCheckoutSummary() {
    if (!checkoutSummaryItems) return;
    checkoutSummaryItems.innerHTML = '';
    let subtotal = 0;
    let itemsDescription = '';
    
    cart.forEach(item => {
      const total = item.price * item.qty;
      subtotal += total;
      
      const itemEl = document.createElement('div');
      itemEl.className = 'checkout-summary-item';
      itemEl.innerHTML = `
        <img class="summary-item-img" src="${item.image}" alt="${item.name}">
        <div class="summary-item-details">
          <div class="summary-item-name">${item.name}</div>
          <div class="summary-item-qty-price">Qty: ${item.qty} × ₹${item.price}</div>
        </div>
        <div class="summary-item-total">₹${total}</div>
      `;
      checkoutSummaryItems.appendChild(itemEl);
    });

    const shippingCost = 50;
    const totalCost = subtotal + shippingCost;

    if (summarySubtotal) summarySubtotal.textContent = `₹${subtotal}`;
    if (summaryTotal) summaryTotal.textContent = `₹${totalCost}`;
  }

  // Step 1 Submit: Shipping details
  if (shippingForm) {
    shippingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      checkoutData.customer = {
        name: document.getElementById('shippingName').value,
        phone: document.getElementById('shippingPhone').value,
        pincode: document.getElementById('shippingPincode').value,
        address: document.getElementById('shippingAddress').value
      };
      
      showCheckoutStep('payment');
    });
  }

  if (backToDetailsBtn) {
    backToDetailsBtn.addEventListener('click', () => {
      showCheckoutStep('details');
    });
  }

  // Payment method selection
  const methodOptions = document.querySelectorAll('.payment-method-option');
  const paymentPanels = document.querySelectorAll('.payment-panel');

  methodOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      methodOptions.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      
      const method = opt.getAttribute('data-method');
      checkoutData.paymentMethod = method;
      
      const radio = opt.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;

      // Show matching panel
      paymentPanels.forEach(panel => {
        panel.classList.remove('active');
        if (panel.id === `panel${method.charAt(0).toUpperCase() + method.slice(1)}`) {
          panel.classList.add('active');
        }
      });
    });
  });

  // Credit Card Animation & Real-time formatting
  const creditCard = document.getElementById('creditCard');
  const cardNumInput = document.getElementById('cardNumInput');
  const cardHolderInput = document.getElementById('cardHolderInput');
  const cardExpiryInput = document.getElementById('cardExpiryInput');
  const cardCvvInput = document.getElementById('cardCvvInput');
  
  const cardNumDisplay = document.getElementById('cardNumDisplay');
  const cardHolderDisplay = document.getElementById('cardHolderDisplay');
  const cardExpiryDisplay = document.getElementById('cardExpiryDisplay');
  const cardCvvDisplay = document.getElementById('cardCvvDisplay');
  const cardBrandLogo = document.getElementById('cardBrandLogo');

  if (creditCard) {
    // Flip on CVV focus
    if (cardCvvInput) {
      cardCvvInput.addEventListener('focus', () => creditCard.classList.add('flipped'));
      cardCvvInput.addEventListener('blur', () => creditCard.classList.remove('flipped'));
    }
  }

  // Live Card Update & Formatting
  if (cardNumInput) {
    cardNumInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\D/g, ''); // Numbers only
      
      // Detect Brand
      if (val.startsWith('4')) {
        cardBrandLogo.textContent = 'VISA';
      } else if (val.startsWith('5')) {
        cardBrandLogo.textContent = 'MASTERCARD';
      } else if (val.startsWith('6')) {
        cardBrandLogo.textContent = 'RUPAY';
      } else {
        cardBrandLogo.textContent = 'CARD';
      }

      // Add spaces
      let formatted = val.match(/.{1,4}/g)?.join(' ') || '';
      e.target.value = formatted;
      
      // Update Display
      cardNumDisplay.textContent = formatted || '•••• •••• •••• ••••';
    });
  }

  if (cardHolderInput) {
    cardHolderInput.addEventListener('input', (e) => {
      cardHolderDisplay.textContent = e.target.value.toUpperCase() || 'YOUR NAME';
    });
  }

  if (cardExpiryInput) {
    cardExpiryInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\D/g, '');
      if (val.length > 2) {
        val = val.substring(0, 2) + '/' + val.substring(2, 4);
      }
      e.target.value = val;
      cardExpiryDisplay.textContent = val || 'MM/YY';
    });
  }

  if (cardCvvInput) {
    cardCvvInput.addEventListener('input', (e) => {
      let val = e.target.value.replace(/\D/g, '');
      e.target.value = val;
      cardCvvDisplay.textContent = val || '•••';
    });
  }

  // Simulate payment processing
  function processPaymentAndFinish() {
    showCheckoutStep('processing');
    
    // Generate order ID
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    checkoutData.orderId = `SBG-${randomNum}`;
    if (successOrderId) successOrderId.textContent = checkoutData.orderId;
    
    // Record current items for WhatsApp receipt before clearing
    checkoutData.items = cart.map(x => ({ name: x.name, qty: x.qty, price: x.price }));
    
    setTimeout(() => {
      showCheckoutStep('success');
      // Confetti effect
      triggerConfetti();
      // Send notification order confirm
      showBrowserNotification(checkoutData.orderId);
      // Clear cart
      cart = [];
      updateCart();
    }, 2000);
  }

  // Show HTML5 native notification and top-right alert banner
  function showBrowserNotification(orderId) {
    // 1. Native HTML5 Notification
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      try {
        new Notification("Order Confirmed! 🧶", {
          body: `Order Reference: ${orderId}. We are looping your creations!`,
          icon: 'crochet_bunny.png'
        });
      } catch (err) {
        console.warn("Notification error:", err);
      }
    }
    
    // 2. Premium slide-down screen notification
    const alertBanner = document.createElement('div');
    alertBanner.className = 'order-confirm-banner';
    alertBanner.innerHTML = `
      <div class="confirm-banner-content">
        <span class="banner-bell">🔔</span>
        <div class="banner-text-wrap">
          <div class="banner-title">Order Confirmed!</div>
          <div class="banner-desc">Reference: <strong>${orderId}</strong>. Check your WhatsApp for receipt.</div>
        </div>
        <button class="banner-close-btn">&times;</button>
      </div>
    `;
    document.body.appendChild(alertBanner);
    setTimeout(() => alertBanner.classList.add('show'), 100);
    
    const closeBtn = alertBanner.querySelector('.banner-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        alertBanner.classList.remove('show');
        setTimeout(() => alertBanner.remove(), 400);
      });
    }

    // Auto-remove after 7 seconds
    setTimeout(() => {
      if (alertBanner.parentElement) {
        alertBanner.classList.remove('show');
        setTimeout(() => alertBanner.remove(), 400);
      }
    }, 7000);
  }

  // Card payment submit
  if (cardForm) {
    cardForm.addEventListener('submit', (e) => {
      e.preventDefault();
      processPaymentAndFinish();
    });
  }

  // --- UPI App Selector Logic ---
  const upiAppBtns = document.querySelectorAll('.upi-app-btn');
  const btnDirectUpiPay = document.getElementById('btnDirectUpiPay');
  const upiIdInput = document.getElementById('upiIdInput');

  upiAppBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const isActive = btn.classList.contains('active');
      upiAppBtns.forEach(b => b.classList.remove('active'));
      
      if (isActive) {
        if (btnDirectUpiPay) btnDirectUpiPay.style.display = 'none';
        if (upiIdInput) {
          upiIdInput.placeholder = 'username@okhdfcbank';
          upiIdInput.required = true;
        }
      } else {
        btn.classList.add('active');
        const appType = btn.getAttribute('data-app');
        
        let appName = 'Google Pay';
        let placeholderSuffix = 'gpay';
        if (appType === 'phonepe') {
          appName = 'PhonePe';
          placeholderSuffix = 'ybl';
        } else if (appType === 'paytm') {
          appName = 'Paytm';
          placeholderSuffix = 'paytm';
        }
        
        if (btnDirectUpiPay) {
          btnDirectUpiPay.textContent = `📱 Pay Directly via ${appName}`;
          btnDirectUpiPay.style.display = 'block';
        }
        
        if (upiIdInput) {
          upiIdInput.placeholder = `username@${placeholderSuffix}`;
        }
      }
    });
  });

  // Direct app pay submit
  if (btnDirectUpiPay) {
    btnDirectUpiPay.addEventListener('click', () => {
      processPaymentAndFinish();
    });
  }

  // UPI payment submit (manual flow)
  if (upiForm) {
    upiForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!upiVerified) {
        alert('Please verify your UPI ID first.');
        return;
      }
      processPaymentAndFinish();
    });
  }

  // Bank Transfer submit
  if (btnBankSubmit) {
    btnBankSubmit.addEventListener('click', () => {
      processPaymentAndFinish();
    });
  }

  // UPI Verification
  if (btnVerifyUpi) {
    btnVerifyUpi.addEventListener('click', () => {
      const upiIdInput = document.getElementById('upiIdInput');
      const statusMsg = document.getElementById('upiStatusMsg');
      if (!upiIdInput || !statusMsg) return;

      const upiVal = upiIdInput.value.trim();
      if (!upiVal.includes('@')) {
        statusMsg.className = 'upi-status-msg error';
        statusMsg.textContent = '❌ Invalid UPI ID. Format: user@bank';
        upiVerified = false;
        return;
      }

      statusMsg.className = 'upi-status-msg';
      statusMsg.textContent = '⌛ Verifying...';

      setTimeout(() => {
        statusMsg.className = 'upi-status-msg success';
        statusMsg.textContent = `✅ Verified: ${checkoutData.customer.name || 'Crochet Customer'}`;
        upiVerified = true;
      }, 1000);
    });
  }

  // QR Code Simulator Timer
  function startQrTimer() {
    const timerEl = document.getElementById('qrTimer');
    if (!timerEl) return;
    if (qrTimerInterval) clearInterval(qrTimerInterval);

    let timeRemaining = 5 * 60; // 5 minutes in seconds

    qrTimerInterval = setInterval(() => {
      let minutes = Math.floor(timeRemaining / 60);
      let seconds = timeRemaining % 60;
      seconds = seconds < 10 ? '0' + seconds : seconds;
      timerEl.textContent = `Scan within 0${minutes}:${seconds}`;

      if (timeRemaining <= 0) {
        clearInterval(qrTimerInterval);
        timerEl.textContent = 'QR Code Expired';
      }
      timeRemaining--;
    }, 1000);
  }

  // COD Direct order confirm
  if (btnCodSubmit) {
    btnCodSubmit.addEventListener('click', () => {
      processPaymentAndFinish();
    });
  }

  // Canvas-free confetti generator using CSS elements
  function triggerConfetti() {
    const colors = ['#C97181', '#A98ECB', '#C99A53', '#F3CBD2', '#9BBF9B', '#E8C46B'];
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.inset = '0';
    container.style.pointerEvents = 'none';
    container.style.zIndex = '999';
    document.body.appendChild(container);

    for (let i = 0; i < 60; i++) {
      const piece = document.createElement('div');
      piece.style.position = 'absolute';
      piece.style.width = `${Math.random() * 8 + 6}px`;
      piece.style.height = `${Math.random() * 8 + 6}px`;
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.top = `-10px`;
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      piece.style.opacity = Math.random();
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      
      container.appendChild(piece);

      const speed = Math.random() * 3 + 2;
      const drift = Math.random() * 200 - 100;
      
      let topVal = -10;
      let leftVal = parseFloat(piece.style.left);
      let rot = Math.random() * 360;

      const anim = setInterval(() => {
        topVal += speed;
        leftVal += drift / 100;
        rot += 5;
        piece.style.top = `${topVal}px`;
        piece.style.left = `${leftVal}%`;
        piece.style.transform = `rotate(${rot}deg)`;

        if (topVal > window.innerHeight) {
          clearInterval(anim);
          piece.remove();
        }
      }, 16);
    }

    setTimeout(() => {
      container.remove();
    }, 6000);
  }

  // Share Receipt on WhatsApp Click
  if (btnSuccessWhatsapp) {
    btnSuccessWhatsapp.addEventListener('click', () => {
      const customer = checkoutData.customer;
      let message = `Hello SBG Crochet World! I've successfully completed payment for my order. Here are my details:\n\n`;
      message += `*Order Reference:* ${checkoutData.orderId}\n`;
      message += `*Name:* ${customer.name}\n`;
      message += `*WhatsApp:* ${customer.phone}\n`;
      message += `*Pincode:* ${customer.pincode}\n`;
      message += `*Delivery Address:* ${customer.address}\n`;
      message += `*Payment Method:* ${checkoutData.paymentMethod.toUpperCase()}\n`;
      message += `*Payment Status:* Successful / Authorized\n\n`;
      
      message += `*Items Ordered:*\n`;
      let subtotal = 0;
      (checkoutData.items || []).forEach((item, index) => {
        const itemTotal = item.price * item.qty;
        subtotal += itemTotal;
        message += `${index + 1}. *${item.name}* (Qty: ${item.qty}) - ₹${item.price} each (Total: ₹${itemTotal})\n`;
      });
      message += `\n*Subtotal:* ₹${subtotal}\n`;
      message += `*Shipping:* ₹50\n`;
      message += `*Total Amount:* ₹${subtotal + 50}\n\n`;
      
      message += `Please confirm my order and let me know the estimated delivery timeframe. Thank you! ❤`;
      
      const encodedMsg = encodeURIComponent(message);
      const whatsappUrl = `https://wa.me/919597667075?text=${encodedMsg}`;
      window.open(whatsappUrl, '_blank');
      closeCheckout();
    });
  }

  // --- Toy Model Selector SVG Toggling & Customizer ---
  const toySelector = document.getElementById('toySelector');
  const previewSvgs = document.querySelectorAll('.preview-svg');
  const addCustomToyBtn = document.getElementById('addCustomToyBtn');

  function updateToyPreview() {
    if (!toySelector) return;
    const selectedToy = toySelector.value; // 'bunny', 'elephant', 'keychain', 'rattle', 'skein'
    previewSvgs.forEach(svg => {
      if (svg.id === `${selectedToy}PreviewSvg`) {
        svg.style.display = 'block';
      } else {
        svg.style.display = 'none';
      }
    });
  }

  if (toySelector) {
    toySelector.addEventListener('change', updateToyPreview);
    updateToyPreview(); // Initialize default
  }

  if (addCustomToyBtn && toySelector) {
    addCustomToyBtn.addEventListener('click', () => {
      const activeSwatch = document.querySelector('.swatch.active');
      const colorName = activeSwatch ? activeSwatch.getAttribute('data-name') : 'Dusty Rose';
      
      const selectedOption = toySelector.options[toySelector.selectedIndex];
      const toyType = toySelector.value;
      const basePrice = parseInt(selectedOption.getAttribute('data-price'));
      const rawToyName = selectedOption.text.split('(')[0].trim().replace(/^[^\w]*/, '').trim();

      const finalName = `Custom ${colorName} - ${rawToyName}`;
      const finalId = `custom_${toyType}_${colorName.toLowerCase().replace(/\s+/g, '_')}`;

      // Image selection mapping
      let imagePath = 'crochet_bunny.png';
      if (toyType === 'elephant') imagePath = 'crochet_elephant.png';
      else if (toyType === 'keychain') imagePath = 'crochet_keychain.png';
      else if (toyType === 'rattle') imagePath = 'crochet_baby_rattle.png';
      else if (toyType === 'skein') {
        if (colorName === 'Sage Green') imagePath = 'yarn_green.png';
        else if (colorName === 'Buttercream') imagePath = 'yarn_cream.png';
        else if (colorName === 'Honey Gold') imagePath = 'yarn_gold.png';
        else imagePath = 'yarn_rose.png';
      }

      const existingItem = cart.find(item => item.id === finalId);
      if (existingItem) {
        existingItem.qty++;
      } else {
        cart.push({
          id: finalId,
          name: finalName,
          price: basePrice,
          image: imagePath,
          qty: 1
        });
      }

      updateCart();
      showToast(`${finalName} added to basket!`);
    });
  }

  // --- Mobile Navigation Menu Toggle ---
  const navToggleBtn = document.getElementById('navToggleBtn');
  const navLinksContainer = document.querySelector('.nav-links');
  const navLinks = document.querySelectorAll('.nav-links a');

  if (navToggleBtn && navLinksContainer) {
    navToggleBtn.addEventListener('click', () => {
      navToggleBtn.classList.toggle('open');
      navLinksContainer.classList.toggle('open');
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navToggleBtn.classList.remove('open');
        navLinksContainer.classList.remove('open');
      });
    });
  }

  // --- Dynamic E-Commerce Catalog (20+ Toys & 20+ Wools) & Portfolio Lightbox ---
  
  const INITIAL_COUNT = 8;   // 4 columns × 2 rows
  const LOAD_MORE_COUNT = 8; // 4 columns × 2 more rows per click

  const toys = [
    // Stuffed Toys (Category: stuffed)
    { id: 'p1', name: 'Dusty Pink Bunny', price: 899, rating: 5.0, reviews: 18, category: 'stuffed', image: 'crochet_bunny.png', desc: 'Soft, cuddly amigurumi bunny hand-looped with organic cotton yarn. Baby-safe.' },
    { id: 'p2', name: 'Soft Lavender Elephant', price: 999, rating: 5.0, reviews: 12, category: 'stuffed', image: 'crochet_elephant.png', desc: 'Sweet crochet elephant with floppy ears and fine loop details. Safe for nurseries.' },
    { id: 'p3', name: 'Honey Teddy Bear', price: 849, rating: 4.8, reviews: 14, category: 'stuffed', image: 'crochet_bunny.png', desc: 'Classic amigurumi teddy bear stuffed with soft, hypoallergenic fiber fill.' },
    { id: 'p4', name: 'Sleepy Koala Bear', price: 950, rating: 5.0, reviews: 21, category: 'stuffed', image: 'crochet_elephant.png', desc: 'Cozy grey koala bear holding a green eucalyptus leaf. Perfect amigurumi adoptable.' },
    { id: 'p5', name: 'Cotton Candy Kitten', price: 699, rating: 4.8, reviews: 11, category: 'stuffed', image: 'crochet_bunny.png', desc: 'Whimsical pastel pink kitten with blue safety eyes and embroidered paws.' },
    { id: 'p6', name: 'Forest Red Fox', price: 899, rating: 4.9, reviews: 16, category: 'stuffed', image: 'crochet_bunny.png', desc: 'Fiery orange fox companion with black paws and white cheek details.' },
    { id: 'p7', name: 'Sleepy Penguin Toy', price: 799, rating: 4.9, reviews: 16, category: 'stuffed', image: 'crochet_bunny.png', desc: 'Soft grey and yellow amigurumi penguin wearing a tiny knitted scarf.' },
    { id: 'p8', name: 'Safari Lion King', price: 1050, rating: 5.0, reviews: 25, category: 'stuffed', image: 'crochet_elephant.png', desc: 'Magnificent lion with a loop-stitch fluffy yarn mane. Perfect baby shower gift.' },
    { id: 'p9', name: 'Nursery Sheep Lamb', price: 879, rating: 4.8, reviews: 19, category: 'stuffed', image: 'crochet_bunny.png', desc: 'Gentle white lamb crocheted with loop stitch for a wooly tactile texture.' },

    // Educational Toys (Category: educational)
    { id: 'p10', name: 'Rainbow Stacking Rings', price: 1299, rating: 5.0, reviews: 34, category: 'educational', image: 'crochet_baby_rattle.png', desc: 'Five colorful graduated rings to stack on a soft crochet post. Develops motor skills.' },
    { id: 'p11', name: 'Crochet Alphabet Blocks', price: 999, rating: 4.9, reviews: 27, category: 'educational', image: 'crochet_baby_rattle.png', desc: 'Set of 4 soft blocks with embroidered letters and high contrast colors. Soft rattle inside.' },
    { id: 'p12', name: 'Counting Fruit Harvest', price: 1199, rating: 5.0, reviews: 22, category: 'educational', image: 'crochet_baby_rattle.png', desc: 'Interactive basket of apple, pear, orange, banana & grape. Teaches counting and colors.' },
    { id: 'p13', name: 'Sensory Shapes Rattle Set', price: 549, rating: 4.6, reviews: 8, category: 'educational', image: 'crochet_baby_rattle.png', desc: 'Cute geometric shapes (sphere, cube, pyramid) with distinct bell sounds.' },
    { id: 'p14', name: 'Color Sorting Cup Set', price: 899, rating: 4.8, reviews: 15, category: 'educational', image: 'crochet_baby_rattle.png', desc: 'Soft cups with matching colored balls for matching, sorting, and counting play.' },

    // Decorative Toys (Category: decorative)
    { id: 'p15', name: 'Blooming Crochet Flower Pot', price: 449, rating: 4.8, reviews: 13, category: 'decorative', image: 'crochet_keychain.png', desc: 'Potted crochet daisy that never fades. Brightens desks, nurseries, or bookshelves.' },
    { id: 'p16', name: 'Sun & Moon Dreamcatcher', price: 1249, rating: 4.9, reviews: 17, category: 'decorative', image: 'crochet_elephant.png', desc: 'Beautiful nursery wall hanging with moon, sun, and dangling stars. Loop hanger.' },
    { id: 'p17', name: 'Mini Magic Mushroom House', price: 649, rating: 4.7, reviews: 9, category: 'decorative', image: 'crochet_keychain.png', desc: 'Charming forest fairy toadstool figurine for imaginative play or decor.' },
    { id: 'p18', name: 'Potted Cactus Garden', price: 599, rating: 4.9, reviews: 23, category: 'decorative', image: 'crochet_keychain.png', desc: 'Set of 3 mini cacti in a crocheted soil pot. Zero watering required.' },
    { id: 'p19', name: 'Starry Sky Garland', price: 799, rating: 4.8, reviews: 12, category: 'decorative', image: 'crochet_baby_rattle.png', desc: '6-foot string of colorful stars, perfect for hanging over cribs or walls.' },
    { id: 'p20', name: 'Crochet Holiday Tree Ornament', price: 349, rating: 5.0, reviews: 30, category: 'decorative', image: 'crochet_keychain.png', desc: 'Delicate mini pine tree decorated with pearl beads and gold star topper.' },

    // Keychains & Gifts (Category: gift)
    { id: 'p21', name: 'Strawberry Bag Charm', price: 249, rating: 4.9, reviews: 15, category: 'gift', image: 'crochet_keychain.png', desc: 'Sweet red strawberry keychain charm with green leafy crown and white details.' },
    { id: 'p22', name: 'Avocado Heart Keychain', price: 299, rating: 4.8, reviews: 19, category: 'gift', image: 'crochet_keychain.png', desc: 'Cute avocado slice keychain with a tiny brown seed heart. Loop attachment included.' },
    { id: 'p23', name: 'Golden Honey Bee Charm', price: 329, rating: 4.9, reviews: 25, category: 'gift', image: 'crochet_keychain.png', desc: 'Striped black and gold bumblebee keychain charm with delicate white wings.' },
    { id: 'p24', name: 'Little Octopus Keychain Charm', price: 299, rating: 4.8, reviews: 20, category: 'gift', image: 'crochet_keychain.png', desc: 'Mini ocean companion keychain with curly tentacles that stretch. Very tactile.' },
    { id: 'p25', name: 'Sweet Cupcake Bag Charm', price: 279, rating: 4.9, reviews: 14, category: 'gift', image: 'crochet_keychain.png', desc: 'Miniature vanilla cupcake charm with pink frosting and a cherry on top.' },
    { id: 'p26', name: 'Crochet Rose Flower Bouquet', price: 1199, rating: 5.0, reviews: 42, category: 'gift', image: 'crochet_bunny.png', desc: 'Wrap of three red roses and baby breath flowers, hand-stitched. The perfect gift.' },
    { id: 'p27', name: 'Cute Bunny Bookmark', price: 220, rating: 4.7, reviews: 18, category: 'gift', image: 'crochet_keychain.png', desc: 'Flattish bunny body bookmark that peaks out of books to save your page.' },

    // Custom Portrait Dolls (Category: custom)
    { id: 'p28', name: 'Custom Family Portrait Doll', price: 1699, rating: 5.0, reviews: 32, category: 'custom', image: 'crochet_portrait_doll.png', desc: 'Personalized human portrait doll modeled after family members. A unique heirloom gift.' },
    { id: 'p29', name: 'Custom Pet Portrait Doll', price: 1499, rating: 5.0, reviews: 40, category: 'custom', image: 'crochet_portrait_doll.png', desc: 'Custom amigurumi pet miniature crocheted from your dog or cat photos. Made to order.' },
    { id: 'p30', name: 'Custom Dog Head Keychain', price: 599, rating: 5.0, reviews: 28, category: 'custom', image: 'crochet_portrait_doll.png', desc: 'Mini custom head keychain of your dog model, crocheted from reference photos.' }
  ];

  const wools = [
    // Acrylic Wool (Category: acrylic)
    { id: 'w1', name: 'Dusty Rose Acrylic Wool', price: 200, rating: 5.0, reviews: 15, category: 'acrylic', image: 'yarn_rose.png', desc: 'Soft dusty rose acrylic wool bundle. Suited for warm clothing and amigurumis.' },
    { id: 'w2', name: 'Sage Green Acrylic Wool', price: 200, rating: 5.0, reviews: 19, category: 'acrylic', image: 'yarn_green.png', desc: 'Vibrant sage green bundle. Structured fibers for ultimate warmth.' },
    { id: 'w3', name: 'Buttercream Acrylic Wool', price: 200, rating: 5.0, reviews: 11, category: 'acrylic', image: 'yarn_cream.png', desc: 'Creamy buttercream wool bundle. Ideal for cozy baby garments.' },
    { id: 'w4', name: 'Honey Gold Acrylic Wool', price: 200, rating: 5.0, reviews: 24, category: 'acrylic', image: 'yarn_gold.png', desc: 'Rich honey gold shade bundle. Adds luxury color to custom projects.' },
    { id: 'w5', name: 'Mustard Yellow Acrylic', price: 200, rating: 5.0, reviews: 23, category: 'acrylic', image: 'yarn_gold.png', desc: 'Bright mustard yellow wool bundle, adds a bold pop of color.' },
    { id: 'w6', name: 'Denim Blue Acrylic Wool', price: 200, rating: 4.7, reviews: 15, category: 'acrylic', image: 'yarn_cream.png', desc: 'Classic denim blue bundle. Great for sweaters and blankets.' },
    { id: 'w7', name: 'Coral Pink Acrylic Wool', price: 200, rating: 4.9, reviews: 20, category: 'acrylic', image: 'yarn_rose.png', desc: 'Vibrant coral pink wool bundle, soft and very eye-catching.' },
    { id: 'w8', name: 'Royal Crimson Acrylic', price: 200, rating: 4.8, reviews: 17, category: 'acrylic', image: 'yarn_rose.png', desc: 'Deep royal crimson red acrylic yarn, excellent definition for amigurumi.' },

    // Cotton Wool (Category: cotton)
    { id: 'w9', name: 'Soft Lavender Cotton Yarn', price: 250, rating: 5.0, reviews: 18, category: 'cotton', image: 'yarn_rose.png', desc: '100% organic cotton yarn in soothing lavender. Hypoallergenic and highly breathable.' },
    { id: 'w10', name: 'Oatmeal Beige Cotton Yarn', price: 250, rating: 4.8, reviews: 12, category: 'cotton', image: 'yarn_cream.png', desc: 'Natural oatmeal beige cotton yarn, wonderful for structured home decor items.' },
    { id: 'w11', name: 'Mint Green Cotton Yarn', price: 250, rating: 4.9, reviews: 22, category: 'cotton', image: 'yarn_green.png', desc: 'Soft baby-safe mint green cotton yarn, clean stitch definition.' },
    { id: 'w12', name: 'Sky Blue Cotton Yarn', price: 250, rating: 4.7, reviews: 14, category: 'cotton', image: 'yarn_cream.png', desc: 'Lightweight sky blue cotton skein, perfect for summer lace knitting.' },
    { id: 'w13', name: 'Petal Blush Cotton Yarn', price: 250, rating: 4.9, reviews: 16, category: 'cotton', image: 'yarn_rose.png', desc: 'Soft pink cotton yarn, extremely smooth feel, perfect for newborn gifts.' },
    { id: 'w14', name: 'Forest Moss Cotton Yarn', price: 250, rating: 4.8, reviews: 19, category: 'cotton', image: 'yarn_green.png', desc: 'Warm earth green cotton yarn, premium matte finish.' },

    // Velvet & Chenille (Category: velvet_chenille)
    { id: 'w15', name: 'Plum Velvet Yarn Bundle', price: 280, rating: 4.9, reviews: 31, category: 'velvet_chenille', image: 'yarn_rose.png', desc: 'Cozy deep plum velvet-soft yarn. Plump, thick structure for quick knits.' },
    { id: 'w16', name: 'Butter Cream Chenille Yarn', price: 280, rating: 5.0, reviews: 25, category: 'velvet_chenille', image: 'yarn_cream.png', desc: 'Extra plush chenille yarn. Fluffy cloud-like touch for cozy pillows.' },
    { id: 'w17', name: 'Forest Green Velvet Yarn', price: 280, rating: 4.8, reviews: 18, category: 'velvet_chenille', image: 'yarn_green.png', desc: 'Luxurious velvet yarn in deep emerald forest shade. Smooth sheen finish.' },
    { id: 'w18', name: 'Terracotta Velvet Yarn', price: 280, rating: 4.7, reviews: 15, category: 'velvet_chenille', image: 'yarn_gold.png', desc: 'Chunky velvet yarn in rustic terracotta red shade, incredibly warm.' },
    { id: 'w19', name: 'Ocean Wave Chenille Yarn', price: 280, rating: 4.9, reviews: 20, category: 'velvet_chenille', image: 'yarn_green.png', desc: 'Bright teal ocean wave chenille yarn. Silky texture for blankets.' },

    // Multicolor Yarn (Category: multicolor)
    { id: 'w20', name: 'Rainbow Swirl Multicolor', price: 260, rating: 5.0, reviews: 29, category: 'multicolor', image: 'yarn_gold.png', desc: 'Self-striping rainbow gradient acrylic yarn. Adds fun colors automatically!' },
    { id: 'w21', name: 'Ocean Breeze Multicolor', price: 260, rating: 4.9, reviews: 21, category: 'multicolor', image: 'yarn_green.png', desc: 'Beautiful mixture of teal, sky blue and white colors in a single skein.' },
    { id: 'w22', name: 'Sunset Glow Multicolor', price: 260, rating: 4.8, reviews: 16, category: 'multicolor', image: 'yarn_rose.png', desc: 'Warm gradient of coral, gold, and pink colors. Creates gorgeous textures.' },
    { id: 'w23', name: 'Autumn Leaves Multicolor', price: 260, rating: 5.0, reviews: 18, category: 'multicolor', image: 'yarn_gold.png', desc: 'Rich blend of terracotta, brown, and mustard tones. Perfect for fall vibes.' },

    // Knitting & Crochet (Category: knitting_crochet)
    { id: 'w24', name: 'Premium Merino Wool Yarn', price: 399, rating: 5.0, reviews: 36, category: 'knitting_crochet', image: 'yarn_rose.png', desc: 'Luxury 100% Merino wool yarn. Extremely soft, fine, and insulating.' },
    { id: 'w25', name: 'Organic Bamboo Silk Yarn', price: 349, rating: 4.8, reviews: 22, category: 'knitting_crochet', image: 'yarn_cream.png', desc: 'High-end blend of bamboo and silk fibers. Drapes beautifully with a slight sheen.' },
    { id: 'w26', name: 'Ergonomic Crochet Hooks Set', price: 599, rating: 5.0, reviews: 45, category: 'knitting_crochet', image: 'crochet_keychain.png', desc: '9 color-coded hooks (2mm to 6mm) with soft rubber handles to reduce hand strain.' },
    { id: 'w27', name: 'Wooden Knitting Needles', price: 249, rating: 4.7, reviews: 13, category: 'knitting_crochet', image: 'crochet_baby_rattle.png', desc: 'Smooth, natural bamboo circular knitting needles. Flexible cord, snag-free.' },
    { id: 'w28', name: 'Stitch Markers & Needles Set', price: 180, rating: 4.9, reviews: 28, category: 'knitting_crochet', image: 'crochet_keychain.png', desc: '50 colorful locking stitch markers and 6 plastic yarn needles in a clear box.' },
    { id: 'w29', name: 'Hypoallergenic Fiber Stuffing', price: 199, rating: 4.8, reviews: 33, category: 'knitting_crochet', image: 'yarn_cream.png', desc: '200g of premium polyester fiber fill. Bouncy, washable, and perfect for toys.' },
    { id: 'w30', name: 'Safety Eyes & Noses Kit', price: 299, rating: 4.9, reviews: 41, category: 'knitting_crochet', image: 'crochet_keychain.png', desc: '100 plastic safety eyes (6mm-12mm) and noses with washers. Crucial for amigurumi.' }
  ];

  // Toy Filters & Rendering States
  let displayedToysCount = INITIAL_COUNT;
  let activeToyCategory = 'all';
  let toySearchQuery = '';
  let toySortOrder = 'popularity';

  // Wool Filters & Rendering States
  let displayedWoolsCount = INITIAL_COUNT;
  let activeWoolCategory = 'all';
  let woolSearchQuery = '';
  let woolSortOrder = 'popularity';

  // Build a single product card element
  function buildProductCard(item, index, isNew = false) {
    const card = document.createElement('div');
    card.className = 'product-card' + (isNew ? ' reveal-animate' : '');
    if (isNew) {
      // Stagger new cards with a delay based on position in the new batch
      card.style.animationDelay = `${(index % LOAD_MORE_COUNT) * 0.06}s`;
    }
    card.innerHTML = `
      <div class="product-img-wrapper">
        <img class="product-img" src="${item.image}" alt="${item.name}" loading="lazy">
      </div>
      <div class="product-info">
        <h3>${item.name}</h3>
        <div class="product-rating">${'★'.repeat(Math.round(item.rating))}${'☆'.repeat(5 - Math.round(item.rating))} <span class="review-count">(${item.reviews})</span></div>
        <p class="product-desc">${item.desc}</p>
        <div class="product-meta">
          <span class="product-price">₹${item.price}</span>
          <button class="add-to-cart-btn" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}" data-image="${item.image}">Add to Basket</button>
        </div>
      </div>
    `;
    card.querySelector('.add-to-cart-btn').addEventListener('click', () => {
      addToCart(item.id, item.name, item.price, item.image);
    });
    return card;
  }

  function renderToys() {
    const grid = document.getElementById('toyGrid');
    if (!grid) return;

    let filtered = toys.filter(t => {
      const matchCategory = activeToyCategory === 'all' || t.category === activeToyCategory;
      const matchSearch = t.name.toLowerCase().includes(toySearchQuery) || 
                          t.desc.toLowerCase().includes(toySearchQuery);
      return matchCategory && matchSearch;
    });

    if (toySortOrder === 'price-asc')  filtered.sort((a, b) => a.price - b.price);
    else if (toySortOrder === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    else if (toySortOrder === 'rating') filtered.sort((a, b) => b.rating - a.rating);
    else filtered.sort((a, b) => b.reviews - a.reviews);

    const loadMoreBtn = document.getElementById('loadMoreToysBtn');

    if (filtered.length === 0) {
      grid.innerHTML = '<p class="no-results-msg">No handcrafted creations match your search. 🧸</p>';
      if (loadMoreBtn) loadMoreBtn.style.display = 'none';
      return;
    }

    const totalFiltered = filtered.length;
    const paginated = filtered.slice(0, displayedToysCount);

    // Full re-render (on filter/search/sort change)
    grid.innerHTML = '';
    paginated.forEach((toy, index) => {
      grid.appendChild(buildProductCard(toy, index, true));
    });

    if (loadMoreBtn) {
      loadMoreBtn.style.display = displayedToysCount >= totalFiltered ? 'none' : 'inline-flex';
    }
  }

  function renderWools() {
    const grid = document.getElementById('woolGrid');
    if (!grid) return;

    let filtered = wools.filter(w => {
      const matchCategory = activeWoolCategory === 'all' || w.category === activeWoolCategory;
      const matchSearch = w.name.toLowerCase().includes(woolSearchQuery) || 
                          w.desc.toLowerCase().includes(woolSearchQuery);
      return matchCategory && matchSearch;
    });

    if (woolSortOrder === 'rating') filtered.sort((a, b) => b.rating - a.rating);
    else filtered.sort((a, b) => b.reviews - a.reviews);

    const loadMoreBtn = document.getElementById('loadMoreWoolsBtn');

    if (filtered.length === 0) {
      grid.innerHTML = '<p class="no-results-msg">No premium materials match your search. 🧶</p>';
      if (loadMoreBtn) loadMoreBtn.style.display = 'none';
      return;
    }

    const totalFiltered = filtered.length;
    const paginated = filtered.slice(0, displayedWoolsCount);

    // Full re-render
    grid.innerHTML = '';
    paginated.forEach((wool, index) => {
      grid.appendChild(buildProductCard(wool, index, true));
    });

    if (loadMoreBtn) {
      loadMoreBtn.style.display = displayedWoolsCount >= totalFiltered ? 'none' : 'inline-flex';
    }
  }

  // --- Search inputs ---
  const toySearchInput = document.getElementById('toySearchInput');
  if (toySearchInput) {
    toySearchInput.addEventListener('input', (e) => {
      toySearchQuery = e.target.value.toLowerCase().trim();
      renderToys();
    });
  }

  const woolSearchInput = document.getElementById('woolSearchInput');
  if (woolSearchInput) {
    woolSearchInput.addEventListener('input', (e) => {
      woolSearchQuery = e.target.value.toLowerCase().trim();
      renderWools();
    });
  }

  // --- Category Filters ---
  const toyFilters = document.querySelectorAll('#toyCategoryFilters .filter-pill');
  toyFilters.forEach(pill => {
    pill.addEventListener('click', () => {
      toyFilters.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeToyCategory = pill.getAttribute('data-category');
      displayedToysCount = 8;
      renderToys();
    });
  });

  const woolFilters = document.querySelectorAll('#woolCategoryFilters .filter-pill');
  woolFilters.forEach(pill => {
    pill.addEventListener('click', () => {
      woolFilters.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeWoolCategory = pill.getAttribute('data-category');
      displayedWoolsCount = 8;
      renderWools();
    });
  });

  // --- Sorting Selector ---
  const toySortSelect = document.getElementById('toySortSelect');
  if (toySortSelect) {
    toySortSelect.addEventListener('change', (e) => {
      toySortOrder = e.target.value;
      renderToys();
    });
  }

  const woolSortSelect = document.getElementById('woolSortSelect');
  if (woolSortSelect) {
    woolSortSelect.addEventListener('change', (e) => {
      woolSortOrder = e.target.value;
      renderWools();
    });
  }

  // --- Load More buttons (append only new cards for smooth animation) ---
  const loadMoreToysBtn = document.getElementById('loadMoreToysBtn');
  if (loadMoreToysBtn) {
    loadMoreToysBtn.addEventListener('click', () => {
      const prevCount = displayedToysCount;
      displayedToysCount += LOAD_MORE_COUNT;

      // Get current filtered & sorted set
      let filtered = toys.filter(t => {
        const matchCategory = activeToyCategory === 'all' || t.category === activeToyCategory;
        const matchSearch = t.name.toLowerCase().includes(toySearchQuery) || t.desc.toLowerCase().includes(toySearchQuery);
        return matchCategory && matchSearch;
      });
      if (toySortOrder === 'price-asc') filtered.sort((a, b) => a.price - b.price);
      else if (toySortOrder === 'price-desc') filtered.sort((a, b) => b.price - a.price);
      else if (toySortOrder === 'rating') filtered.sort((a, b) => b.rating - a.rating);
      else filtered.sort((a, b) => b.reviews - a.reviews);

      const grid = document.getElementById('toyGrid');
      const newItems = filtered.slice(prevCount, displayedToysCount);

      newItems.forEach((toy, i) => {
        grid.appendChild(buildProductCard(toy, i, true));
      });

      loadMoreToysBtn.style.display = displayedToysCount >= filtered.length ? 'none' : 'inline-flex';
    });
  }

  const loadMoreWoolsBtn = document.getElementById('loadMoreWoolsBtn');
  if (loadMoreWoolsBtn) {
    loadMoreWoolsBtn.addEventListener('click', () => {
      const prevCount = displayedWoolsCount;
      displayedWoolsCount += LOAD_MORE_COUNT;

      let filtered = wools.filter(w => {
        const matchCategory = activeWoolCategory === 'all' || w.category === activeWoolCategory;
        const matchSearch = w.name.toLowerCase().includes(woolSearchQuery) || w.desc.toLowerCase().includes(woolSearchQuery);
        return matchCategory && matchSearch;
      });
      if (woolSortOrder === 'rating') filtered.sort((a, b) => b.rating - a.rating);
      else filtered.sort((a, b) => b.reviews - a.reviews);

      const grid = document.getElementById('woolGrid');
      const newItems = filtered.slice(prevCount, displayedWoolsCount);

      newItems.forEach((wool, i) => {
        grid.appendChild(buildProductCard(wool, i, true));
      });

      loadMoreWoolsBtn.style.display = displayedWoolsCount >= filtered.length ? 'none' : 'inline-flex';
    });
  }

  // --- Lite Portfolio Filters ---
  const gfilters = document.querySelectorAll('#galleryFilters .gfilter-pill');
  const gtiles = document.querySelectorAll('#galleryGrid .gtile');

  gfilters.forEach(pill => {
    pill.addEventListener('click', () => {
      gfilters.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      
      const targetCategory = pill.getAttribute('data-category');
      gtiles.forEach(tile => {
        const cat = tile.getAttribute('data-category');
        if (targetCategory === 'all' || cat === targetCategory) {
          tile.classList.remove('hidden');
        } else {
          tile.classList.add('hidden');
        }
      });
    });
  });

  // --- Fullscreen Lightbox Modal ---
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxWhatsAppCta = document.getElementById('lightboxWhatsAppCta');

  gtiles.forEach(tile => {
    tile.addEventListener('click', () => {
      if (!lightboxModal) return;
      
      const bgStyle = tile.style.backgroundImage;
      const imageUrl = bgStyle.slice(4, -1).replace(/"/g, ""); // Extract url
      const title = tile.getAttribute('data-title') || 'Crochet Creation';
      const desc = tile.getAttribute('data-desc') || '';
      
      if (lightboxImage) lightboxImage.src = imageUrl;
      if (lightboxCaption) lightboxCaption.textContent = `${title} — ${desc}`;
      
      if (lightboxWhatsAppCta) {
        const inquireText = `Hello SBG Crochet World! I'm inquiring about the design "${title}" from your portfolio gallery. Can you confirm if you take custom orders for this style?`;
        lightboxWhatsAppCta.href = `https://wa.me/919597667075?text=${encodeURIComponent(inquireText)}`;
      }
      
      lightboxModal.classList.add('open');
    });
  });

  function closeLightbox() {
    if (lightboxModal) lightboxModal.classList.remove('open');
  }

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }

  // --- Customer Shared Ideas — Animated IntersectionObserver ---
  function initIdeaCardAnimations() {
    const ideaCards = document.querySelectorAll('.idea-card');
    if (ideaCards.length === 0) return;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            obs.unobserve(entry.target);
          }
        });
      }, {
        root: null,
        threshold: 0.08,
        rootMargin: '0px 0px -20px 0px'
      });

      ideaCards.forEach((card, index) => {
        // Stagger delay: 4 columns, each column-position gets +80ms
        const colPos = index % 4;
        card.style.transitionDelay = `${colPos * 0.10 + Math.floor(index / 4) * 0.05}s`;
        observer.observe(card);
      });

      // Immediately reveal cards already in viewport (above the fold)
      setTimeout(() => {
        ideaCards.forEach(card => {
          const rect = card.getBoundingClientRect();
          if (rect.top < window.innerHeight && rect.bottom > 0) {
            card.classList.add('in-view');
          }
        });
      }, 100);

    } else {
      // Fallback: show all immediately
      ideaCards.forEach(card => card.classList.add('in-view'));
    }
  }

  // --- Gallery Tiles IntersectionObserver ---
  function initGalleryAnimations() {
    const galleryTiles = document.querySelectorAll('.gtile');
    if (galleryTiles.length === 0) return;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });

      galleryTiles.forEach((tile, index) => {
        tile.style.transitionDelay = `${(index % 6) * 0.07}s`;
        observer.observe(tile);
      });
    } else {
      galleryTiles.forEach(tile => tile.classList.add('revealed'));
    }
  }

  // Render initial databases
  renderToys();
  renderWools();

  // Initial cart UI load
  updateCart();

  // Initialize scroll animations
  initIdeaCardAnimations();
  initGalleryAnimations();
});


document.addEventListener("DOMContentLoaded", () => {

  setupShowMore("#toyGrid", "#loadMoreToysBtn");
  setupShowMore("#woolGrid", "#loadMoreWoolsBtn");
  setupShowMore("#ideasGrid", "#loadMoreIdeasBtn");

});

function setupShowMore(gridSelector, buttonSelector) {

  const grid = document.querySelector(gridSelector);
  const button = document.querySelector(buttonSelector);

  if (!grid || !button) return;

  const cards = [...grid.children];

  cards.forEach((card, index) => {
    if (index >= 8) {
      card.style.display = "none";
    }
  });

  button.addEventListener("click", () => {

    const hiddenCards = cards.filter(
      card => card.style.display === "none"
    );

    hiddenCards.slice(0, 8).forEach(card => {
      card.style.display = "";
    });

    if (
      cards.filter(card => card.style.display === "none").length === 0
    ) {
      button.style.display = "none";
    }
  });
}