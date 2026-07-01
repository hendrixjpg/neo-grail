import React, { useState, useEffect } from 'react';
import { ShoppingBag, Heart, X, Trash2, User, Sparkles, Plus, Minus, ArrowRight, ShieldCheck, Ticket, Building, ChevronRight, Lock, CreditCard, LogOut, LogIn, Mail, Phone, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Helmet } from 'react-helmet-async';
import { Analytics } from '@vercel/analytics/react';
import { auth, googleAuthProvider } from './lib/firebase.ts';
import { signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from 'firebase/auth';

// Core imports
import { Product, CartItem, WishlistItem, ColorOption, Vendor, Order, OrderItemFulfillment, SavedPaymentMethod, PaymentDetails } from './types';
import { PRODUCTS, SEED_PRODUCTS, CYBER_MINIMALIST_IMAGE, HEAVYWEIGHT_STREETWEAR_IMAGE } from './data';
import { INITIAL_VENDORS, SEED_VENDORS } from './vendorsData';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import Filters from './components/Filters';
import ProductDetails from './components/ProductDetails';
import CartCheckout from './components/CartCheckout';
import VendorPortal from './components/VendorPortal';
import Newsletter from './components/Newsletter';
import Footer from './components/Footer';
import OrderTracker from './components/OrderTracker';

export default function App() {
  // Navigation & Details view states
  const [currentView, setView] = useState<'home' | 'shop' | 'cart-checkout' | 'vendor-portal'>('home');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  // Dynamic shared multi-vendor core states
  const [vendors, setVendors] = useState<Vendor[]>(() => {
    const local = localStorage.getItem('neo_grail_vendors');
    return local ? JSON.parse(local) : [];
  });

  const [currentVendor, setCurrentVendor] = useState<Vendor | null>(() => {
    const activeId = localStorage.getItem('neo_grail_active_vendor_id');
    if (!activeId) return null;
    const list = localStorage.getItem('neo_grail_vendors');
    const vendorList: Vendor[] = list ? JSON.parse(list) : [];
    return vendorList.find(v => v.id === activeId) || null;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const local = localStorage.getItem('neo_grail_products');
    if (local) return JSON.parse(local);

    // Map default PRODUCTS to contain correct vendor links initially
    return PRODUCTS.map((product) => {
      let vId = 'neo-grail';
      let vName = 'NEO.GRAIL';

      if (product.id === 'heavyweight-essentials' || product.id === 'brutalist-combat-boot' || product.id === 'puffer-vest-void') {
        vId = 'void-labs';
        vName = 'VOID LABS';
      } else if (product.id === 'tactical-cargo-pant' || product.id === 'utility-crossbody-bag') {
        vId = 'apex-archive';
        vName = 'APEX ARCHIVE';
      } else if (product.id === 'acid-wash-boxy-tee') {
        vId = 'sensei-couture';
        vName = 'SENSEI COUTURE';
      }

      return {
        ...product,
        vendorId: vId,
        vendorName: vName,
      };
    });
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const local = localStorage.getItem('neo_grail_orders');
    return local ? JSON.parse(local) : [];
  });

  // Cart & Wishlist persistence with localStorage
  const [cart, setCart] = useState<CartItem[]>(() => {
    const local = localStorage.getItem('neo_grail_cart');
    return local ? JSON.parse(local) : [];
  });
  const [wishlist, setWishlist] = useState<WishlistItem[]>(() => {
    const local = localStorage.getItem('neo_grail_wishlist');
    return local ? JSON.parse(local) : [];
  });

  // Search & Filter parameters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSize, setSelectedSize] = useState('All');
  const [selectedColor, setSelectedColor] = useState('All');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 300]);

  // Drawer overlay triggers
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const [accountDrawerOpen, setAccountDrawerOpen] = useState(false);

  // Saved Payment Methods state
  const [savedPaymentMethods, setSavedPaymentMethods] = useState<SavedPaymentMethod[]>(() => {
    const local = localStorage.getItem('neo_grail_saved_payments');
    if (local) return JSON.parse(local);
    return [
      {
        id: 'pay-1',
        cardNumber: '4111 2222 3333 7777',
        cardName: 'Noah Westwood',
        expiryDate: '12/29',
        cvv: '777',
        isDefault: true
      }
    ];
  });

  const [drawerAddCardOpen, setDrawerAddCardOpen] = useState(false);
  const [newCardNumber, setNewCardNumber] = useState('');
  const [newCardName, setNewCardName] = useState('');
  const [newExpiryDate, setNewExpiryDate] = useState('');
  const [newCvv, setNewCvv] = useState('');
  const [addCardError, setAddCardError] = useState('');

  // Firebase Auth and Cloud SQL syncing state
  const [user, setUser] = useState<any | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [mockToken, setMockToken] = useState<string | null>(() => {
    return localStorage.getItem('neo_grail_mock_token');
  });

  // Email/Phone authentication states
  const [authTab, setAuthTab] = useState<'email' | 'phone'>('email');
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [displayNameInput, setDisplayNameInput] = useState('');
  const [phoneStep, setPhoneStep] = useState<'input' | 'verify'>('input');
  const [verificationCodeInput, setVerificationCodeInput] = useState('');
  const [authError, setAuthError] = useState('');

  const getAuthHeaders = async () => {
    if (mockToken) {
      return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${mockToken}`
      };
    }
    if (!auth.currentUser) return {};
    const token = await auth.currentUser.getIdToken();
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const loadPaymentMethods = async () => {
    try {
      const headers = await getAuthHeaders();
      if (!headers.Authorization) return;
      const res = await fetch('/api/payments', { headers });
      if (res.ok) {
        const data = await res.json();
        setSavedPaymentMethods(data);
      }
    } catch (err) {
      console.error("Error loading payments from Cloud SQL:", err);
    }
  };

  const loadOrders = async () => {
    try {
      const headers = await getAuthHeaders();
      if (!headers.Authorization) return;
      const res = await fetch('/api/orders', { headers });
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error("Error loading orders from Cloud SQL:", err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      const savedMockToken = localStorage.getItem('neo_grail_mock_token');
      const savedMockUser = localStorage.getItem('neo_grail_mock_user');

      if (firebaseUser) {
        setUser(firebaseUser);
        setMockToken(null);
        localStorage.removeItem('neo_grail_mock_token');
        localStorage.removeItem('neo_grail_mock_user');
        setAuthLoading(false);

        try {
          const token = await firebaseUser.getIdToken();
          const res = await fetch('/api/users/sync', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          });
          if (res.ok) {
            const headers = { 'Authorization': `Bearer ${token}` };
            const paymentsRes = await fetch('/api/payments', { headers });
            if (paymentsRes.ok) {
              const paymentsData = await paymentsRes.json();
              setSavedPaymentMethods(paymentsData);
            }
            const ordersRes = await fetch('/api/orders', { headers });
            if (ordersRes.ok) {
              const ordersData = await ordersRes.json();
              setOrders(ordersData);
            }
          }
        } catch (err) {
          console.error("Error syncing authenticated user with backend Cloud SQL:", err);
        }
      } else if (savedMockToken && savedMockUser) {
        try {
          const parsedUser = JSON.parse(savedMockUser);
          setUser(parsedUser);
          setMockToken(savedMockToken);
          setAuthLoading(false);

          const headers = { 'Authorization': `Bearer ${savedMockToken}` };
          const paymentsRes = await fetch('/api/payments', { headers });
          if (paymentsRes.ok) {
            const paymentsData = await paymentsRes.json();
            setSavedPaymentMethods(paymentsData);
          }
          const ordersRes = await fetch('/api/orders', { headers });
          if (ordersRes.ok) {
            const ordersData = await ordersRes.json();
            setOrders(ordersData);
          }
        } catch (err) {
          console.error("Error restoring simulated sandbox user:", err);
          setAuthLoading(false);
        }
      } else {
        setUser(null);
        setAuthLoading(false);
        const localPayments = localStorage.getItem('neo_grail_saved_payments');
        if (localPayments) setSavedPaymentMethods(JSON.parse(localPayments));
        const localOrders = localStorage.getItem('neo_grail_orders');
        if (localOrders) setOrders(JSON.parse(localOrders));
      }
    });

    return () => unsubscribe();
  }, []);

  // Order status tracker modal states
  const [orderTrackerOpen, setOrderTrackerOpen] = useState(false);
  const [trackerOrderId, setTrackerOrderId] = useState('');

  // Sync state structures to localStorage (for fallback when not logged in)
  useEffect(() => {
    if (!user) {
      localStorage.setItem('neo_grail_saved_payments', JSON.stringify(savedPaymentMethods));
    }
  }, [savedPaymentMethods, user]);

  useEffect(() => {
    localStorage.setItem('neo_grail_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('neo_grail_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('neo_grail_vendors', JSON.stringify(vendors));
  }, [vendors]);

  useEffect(() => {
    if (currentVendor) {
      localStorage.setItem('neo_grail_active_vendor_id', currentVendor.id);
    } else {
      localStorage.removeItem('neo_grail_active_vendor_id');
    }
  }, [currentVendor]);

  useEffect(() => {
    localStorage.setItem('neo_grail_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem('neo_grail_orders', JSON.stringify(orders));
    }
  }, [orders, user]);

  // --- Authentication Helpers ---
  const handleGoogleSignIn = async () => {
    try {
      setAuthLoading(true);
      const result = await signInWithPopup(auth, googleAuthProvider);
      // Clean up mock auth if real auth succeeded
      setMockToken(null);
      localStorage.removeItem('neo_grail_mock_token');
      localStorage.removeItem('neo_grail_mock_user');
      setUser(result.user);
    } catch (err: any) {
      console.error("Firebase Popup Auth Error:", err);
      
      const isIframeConstraint = 
        err.code === 'auth/popup-blocked' || 
        err.code === 'auth/cancelled-popup-request' ||
        err.message?.includes('popup') ||
        err.message?.includes('assertion') ||
        err.message?.includes('Pending promise was never set');
        
      if (isIframeConstraint) {
        let confirmSandbox = true;
        try {
          confirmSandbox = confirm(
            "Secure Google Sign-In popups are blocked by your browser's security policies inside the nested preview iframe.\n\n" +
            "Would you like to bypass using our high-contrast Developer Sandbox profile instead? This lets you fully test payments and synchronization with the relational database."
          );
        } catch (e) {
          console.warn("Native confirm blocked in iframe, auto-bypassing to Sandbox Mode.", e);
        }
        if (confirmSandbox) {
          await handleSandboxLogin();
        }
      } else {
        try {
          alert("Authentication Error: " + err.message);
        } catch (e) {
          console.error("Authentication Error: " + err.message, e);
        }
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSandboxLogin = async () => {
    const sandboxUid = `sandbox-vip-${Math.floor(100000 + Math.random() * 900000)}`;
    let sandboxEmail: string | null = "alex.rivera@techmail.com";
    try {
      sandboxEmail = prompt("Enter an email for your sandbox VIP account:", "alex.rivera@techmail.com");
    } catch (e) {
      console.warn("Native prompt blocked in iframe, using default email.", e);
    }
    if (!sandboxEmail) return;

    const sandboxUser = {
      uid: sandboxUid,
      email: sandboxEmail,
      displayName: sandboxEmail.split('@')[0].toUpperCase(),
      emailVerified: true,
      photoURL: null,
      isAnonymous: false,
    };

    const token = `sandbox-${sandboxUid}-${encodeURIComponent(sandboxEmail)}`;
    localStorage.setItem('neo_grail_mock_token', token);
    localStorage.setItem('neo_grail_mock_user', JSON.stringify(sandboxUser));
    
    setMockToken(token);
    setUser(sandboxUser);
    setAuthLoading(true);

    try {
      const res = await fetch('/api/users/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const headers = { 'Authorization': `Bearer ${token}` };
        const paymentsRes = await fetch('/api/payments', { headers });
        if (paymentsRes.ok) {
          const paymentsData = await paymentsRes.json();
          setSavedPaymentMethods(paymentsData);
        }
        const ordersRes = await fetch('/api/orders', { headers });
        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          setOrders(ordersData);
        }
      }
    } catch (err) {
      console.error("Error syncing sandbox user:", err);
    } finally {
      setAuthLoading(false);
    }
  };

  const createSandboxUser = async (email: string, displayName: string) => {
    const sandboxUid = `sandbox-vip-${Math.floor(100000 + Math.random() * 900000)}`;
    const sandboxUser = {
      uid: sandboxUid,
      email: email,
      displayName: displayName.toUpperCase(),
      emailVerified: true,
      photoURL: null,
      isAnonymous: false,
    };

    const token = `sandbox-${sandboxUid}-${encodeURIComponent(email)}`;
    localStorage.setItem('neo_grail_mock_token', token);
    localStorage.setItem('neo_grail_mock_user', JSON.stringify(sandboxUser));
    
    setMockToken(token);
    setUser(sandboxUser);
    setAuthLoading(true);

    try {
      const res = await fetch('/api/users/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const headers = { 'Authorization': `Bearer ${token}` };
        const paymentsRes = await fetch('/api/payments', { headers });
        if (paymentsRes.ok) {
          const paymentsData = await paymentsRes.json();
          setSavedPaymentMethods(paymentsData);
        }
        const ordersRes = await fetch('/api/orders', { headers });
        if (ordersRes.ok) {
          const ordersData = await ordersRes.json();
          setOrders(ordersData);
        }
      }
    } catch (e) {
      console.error("Error syncing sandbox user:", e);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!emailInput || !passwordInput) {
      setAuthError('Please enter both email and password.');
      return;
    }
    if (authMode === 'signup' && !displayNameInput) {
      setAuthError('Please enter your name.');
      return;
    }

    try {
      setAuthLoading(true);
      if (authMode === 'signup') {
        try {
          const credential = await createUserWithEmailAndPassword(auth, emailInput, passwordInput);
          if (displayNameInput) {
            await updateProfile(credential.user, { displayName: displayNameInput });
          }
          // Clear inputs
          setEmailInput('');
          setPasswordInput('');
          setDisplayNameInput('');
        } catch (firebaseErr: any) {
          console.warn("Real Firebase signup failed, falling back to Sandbox Auth:", firebaseErr);
          await createSandboxUser(emailInput, displayNameInput || emailInput.split('@')[0]);
        }
      } else {
        try {
          await signInWithEmailAndPassword(auth, emailInput, passwordInput);
          setEmailInput('');
          setPasswordInput('');
        } catch (firebaseErr: any) {
          console.warn("Real Firebase login failed, falling back to Sandbox Auth:", firebaseErr);
          await createSandboxUser(emailInput, emailInput.split('@')[0]);
        }
      }
    } catch (err: any) {
      setAuthError(err.message || 'An error occurred during authentication.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handlePhoneAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!phoneInput) {
      setAuthError('Please enter a valid phone number.');
      return;
    }

    setAuthLoading(true);
    // Real SMS requires RecaptchaVerifier and real domain, inside the iframe we simulate SMS code entry
    setTimeout(() => {
      setPhoneStep('verify');
      setAuthLoading(false);
    }, 800);
  };

  const handlePhoneVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!verificationCodeInput) {
      setAuthError('Please enter the 6-digit verification code.');
      return;
    }

    if (verificationCodeInput !== '123456') {
      setAuthError('Invalid code. For simulation, please enter 123456.');
      return;
    }

    setAuthLoading(true);
    const phoneEmail = `${phoneInput.replace(/[^0-9]/g, '')}@phone.grail.com`;
    const displayName = `PHONE USER (${phoneInput})`;
    await createSandboxUser(phoneEmail, displayName);
    
    // Reset steps
    setPhoneInput('');
    setPhoneStep('input');
    setVerificationCodeInput('');
  };

  const handleSignOut = async () => {
    try {
      setAuthLoading(true);
      await signOut(auth);
      setMockToken(null);
      localStorage.removeItem('neo_grail_mock_token');
      localStorage.removeItem('neo_grail_mock_user');
      setUser(null);
      setSavedPaymentMethods([]);
    } catch (err) {
      console.error("Error signing out:", err);
    } finally {
      setAuthLoading(false);
    }
  };

  // --- Payment Method Callbacks ---
  const handleAddPaymentMethod = async (details: PaymentDetails) => {
    if (user) {
      try {
        const headers = await getAuthHeaders();
        const res = await fetch('/api/payments', {
          method: 'POST',
          headers,
          body: JSON.stringify(details)
        });
        if (res.ok) {
          await loadPaymentMethods();
        }
      } catch (err) {
        console.error("Error adding payment method to Cloud SQL:", err);
      }
    } else {
      const newMethod: SavedPaymentMethod = {
        id: `pay-${Math.floor(100000 + Math.random() * 900000)}`,
        ...details,
        isDefault: savedPaymentMethods.length === 0
      };
      setSavedPaymentMethods(prev => [...prev, newMethod]);
    }
  };

  const handleRemovePaymentMethod = async (id: string | number) => {
    if (user) {
      try {
        const headers = await getAuthHeaders();
        const res = await fetch(`/api/payments/${id}`, {
          method: 'DELETE',
          headers
        });
        if (res.ok) {
          await loadPaymentMethods();
        }
      } catch (err) {
        console.error("Error deleting payment method from Cloud SQL:", err);
      }
    } else {
      setSavedPaymentMethods(prev => {
        const filtered = prev.filter(p => p.id !== id);
        if (prev.find(p => p.id === id)?.isDefault && filtered.length > 0) {
          filtered[0].isDefault = true;
        }
        return filtered;
      });
    }
  };

  const handleSetDefaultPaymentMethod = async (id: string | number) => {
    if (user) {
      try {
        const headers = await getAuthHeaders();
        const res = await fetch(`/api/payments/${id}/default`, {
          method: 'POST',
          headers
        });
        if (res.ok) {
          await loadPaymentMethods();
        }
      } catch (err) {
        console.error("Error setting default payment in Cloud SQL:", err);
      }
    } else {
      setSavedPaymentMethods(prev =>
        prev.map(p => ({
          ...p,
          isDefault: p.id === id
        }))
      );
    }
  };

  const handleDrawerAddCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCardNumber || !newCardName || !newExpiryDate || !newCvv) {
      setAddCardError('All fields are required');
      return;
    }
    const cleanNumber = newCardNumber.replace(/\s/g, '');
    if (cleanNumber.length < 13) {
      setAddCardError('Card number is too short');
      return;
    }
    handleAddPaymentMethod({
      cardNumber: newCardNumber,
      cardName: newCardName,
      expiryDate: newExpiryDate,
      cvv: newCvv
    });
    setNewCardNumber('');
    setNewCardName('');
    setNewExpiryDate('');
    setNewCvv('');
    setAddCardError('');
    setDrawerAddCardOpen(false);
  };

  // --- Multi-Vendor System Callbacks ---
  const handleLoginAsVendor = (vendorId: string | null) => {
    if (!vendorId) {
      setCurrentVendor(null);
      localStorage.removeItem('neo_grail_active_vendor_id');
      return;
    }
    const found = vendors.find(v => v.id === vendorId);
    if (found) {
      setCurrentVendor(found);
      localStorage.setItem('neo_grail_active_vendor_id', vendorId);
    }
  };

  const handleRegisterVendor = (newVendorData: Omit<Vendor, 'joinedDate' | 'rating' | 'balance'>) => {
    const newVendor: Vendor = {
      ...newVendorData,
      rating: 5.0,
      joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      balance: 150 // Sign-up bonus balance
    };
    setVendors(prev => {
      const next = [...prev, newVendor];
      localStorage.setItem('neo_grail_vendors', JSON.stringify(next));
      return next;
    });
  };

  const handleUpdateVendorProfile = (updatedVendor: Vendor) => {
    setVendors(prev => {
      const next = prev.map(v => v.id === updatedVendor.id ? updatedVendor : v);
      localStorage.setItem('neo_grail_vendors', JSON.stringify(next));
      return next;
    });
    setCurrentVendor(updatedVendor);
  };

  const handleDeleteVendor = (vendorId: string) => {
    setVendors(prev => {
      const next = prev.filter(v => v.id !== vendorId);
      localStorage.setItem('neo_grail_vendors', JSON.stringify(next));
      return next;
    });

    if (currentVendor?.id === vendorId) {
      setCurrentVendor(null);
      localStorage.removeItem('neo_grail_active_vendor_id');
    }

    setProducts(prev => {
      const next = prev.filter(p => p.vendorId !== vendorId);
      localStorage.setItem('neo_grail_products', JSON.stringify(next));
      return next;
    });

    setCart(prev => {
      const next = prev.filter(item => item.product.vendorId !== vendorId);
      localStorage.setItem('neo_grail_cart', JSON.stringify(next));
      return next;
    });

    setWishlist(prev => {
      const next = prev.filter(item => item.product.vendorId !== vendorId);
      localStorage.setItem('neo_grail_wishlist', JSON.stringify(next));
      return next;
    });
  };

  const handleAddProduct = (newProduct: Product) => {
    setProducts(prev => {
      const next = [newProduct, ...prev];
      localStorage.setItem('neo_grail_products', JSON.stringify(next));
      return next;
    });
  };

  const handleEditProduct = (updatedProduct: Product) => {
    setProducts(prev => {
      const next = prev.map(p => p.id === updatedProduct.id ? updatedProduct : p);
      localStorage.setItem('neo_grail_products', JSON.stringify(next));
      return next;
    });
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts(prev => {
      const next = prev.filter(p => p.id !== productId);
      localStorage.setItem('neo_grail_products', JSON.stringify(next));
      return next;
    });
  };

  const handleUpdateFulfillment = (
    orderId: string, 
    productId: string, 
    size: string, 
    colorName: string, 
    status: OrderItemFulfillment['status']
  ) => {
    setOrders(prev => {
      const next = prev.map(order => {
        if (order.id !== orderId) return order;

        const currentStatuses = order.fulfillmentStatuses || [];
        const index = currentStatuses.findIndex(
          s => s.productId === productId && s.size === size && s.colorName === colorName
        );

        let nextStatuses = [...currentStatuses];
        if (index > -1) {
          nextStatuses[index] = { ...nextStatuses[index], status };
        } else {
          nextStatuses.push({ productId, size, colorName, status });
        }

        return {
          ...order,
          fulfillmentStatuses: nextStatuses
        };
      });
      localStorage.setItem('neo_grail_orders', JSON.stringify(next));
      return next;
    });
  };

  const handlePlaceOrder = async (order: Order) => {
    if (user) {
      try {
        const headers = await getAuthHeaders();
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            orderId: order.id,
            items: order.items,
            shipping: order.shipping,
            subtotal: order.subtotal,
            shippingCost: order.shippingCost,
            total: order.total,
            date: order.date,
            fulfillmentStatuses: order.fulfillmentStatuses
          })
        });
        if (res.ok) {
          await loadOrders();
          return;
        }
      } catch (err) {
        console.error("Error storing order in Cloud SQL:", err);
      }
    }
    setOrders(prev => {
      const next = [order, ...prev];
      localStorage.setItem('neo_grail_orders', JSON.stringify(next));
      return next;
    });
  };

  // --- Cart & Wishlist functions ---
  const handleAddToCart = (product: Product, size: string, color: ColorOption) => {
    setCart((prev) => {
      // Check if duplicate item exists
      const existingIndex = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.selectedSize === size &&
          item.selectedColor.name === color.name
      );

      if (existingIndex > -1) {
        const nextCart = [...prev];
        nextCart[existingIndex].quantity += 1;
        return nextCart;
      }

      return [...prev, { product, selectedSize: size, selectedColor: color, quantity: 1 }];
    });
  };

  const handleUpdateQuantity = (index: number, quantity: number) => {
    setCart((prev) => {
      const nextCart = [...prev];
      nextCart[index].quantity = quantity;
      return nextCart;
    });
  };

  const handleRemoveItem = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleToggleWishlist = (product: Product) => {
    setWishlist((prev) => {
      const exists = prev.some((item) => item.product.id === product.id);
      if (exists) {
        return prev.filter((item) => item.product.id !== product.id);
      }
      return [...prev, { product }];
    });
  };

  const handleClearFilters = () => {
    setSelectedCategory('All');
    setSelectedSize('All');
    setSelectedColor('All');
    setPriceRange([0, 300]);
    setSearchQuery('');
  };

  const handlePurgeAllData = () => {
    localStorage.setItem('neo_grail_vendors', JSON.stringify([]));
    localStorage.removeItem('neo_grail_active_vendor_id');
    localStorage.setItem('neo_grail_products', JSON.stringify([]));
    localStorage.setItem('neo_grail_orders', JSON.stringify([]));
    localStorage.setItem('neo_grail_cart', JSON.stringify([]));
    localStorage.setItem('neo_grail_wishlist', JSON.stringify([]));
    setVendors([]);
    setProducts([]);
    setOrders([]);
    setCart([]);
    setWishlist([]);
    setCurrentVendor(null);
    alert('All vendor, product, cart, and order registries have been successfully cleared. Platform is now in a clean, deployable slate.');
  };

  const handleSeedDemoData = () => {
    const seedOrdersList = [
      {
        id: "NEO-ORD-845210",
        items: [
          {
            product: {
              id: 'cyber-hoodie',
              name: 'CYBERPUNK SLATE REFLECTIVE HOODIE',
              price: 185,
              rating: 4.9,
              reviewCount: 34,
              images: ['https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80'],
              category: 'Outerwear',
              description: 'Reflective heavy drop hoodie',
              sizes: ['M', 'L'],
              colors: [{ name: 'Reflective Slate', value: '#3f3f46' }],
              details: [],
              tags: [],
              inStock: true,
              vendorId: 'neo-grail',
              vendorName: 'NEO.GRAIL'
            },
            selectedSize: 'M',
            selectedColor: { name: 'Reflective Slate', value: '#3f3f46' },
            quantity: 1
          }
        ],
        shipping: {
          fullName: "Alex Rivera",
          email: "alex.rivera@techmail.com",
          address: "512 Vapour Boulevard Suite 4B",
          city: "Seattle",
          postalCode: "98101",
          country: "United States",
          phone: "+1 (206) 555-0142"
        },
        subtotal: 185,
        shippingCost: 0,
        total: 185,
        date: "June 28, 2026",
        fulfillmentStatuses: [
          { productId: 'cyber-hoodie', size: 'M', colorName: 'Reflective Slate', status: 'Pending' }
        ]
      },
      {
        id: "ORD-942851",
        items: [
          {
            product: {
              id: 'tactical-cargo-pant',
              name: 'NEO-UTILITY STRUCTURAL CARGO PANTS',
              price: 135,
              rating: 4.7,
              reviewCount: 78,
              images: ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80'],
              category: 'Pants',
              description: 'Constructed with water-repellent Japanese ripstop nylon...',
              sizes: ['28', '30', '32', '34', '36'],
              colors: [{ name: 'Obsidian Black', value: '#09090b' }],
              details: [],
              tags: [],
              inStock: true,
              vendorId: 'neo-grail',
              vendorName: 'NEO.GRAIL'
            },
            selectedSize: '32',
            selectedColor: { name: 'Obsidian Black', value: '#09090b' },
            quantity: 1
          }
        ],
        shipping: {
          fullName: "Noah Westwood",
          email: "noah.westwood@vip.grails.com",
          address: "777 Streetwear Heights, District 9",
          city: "Los Angeles",
          postalCode: "90001",
          country: "United States",
          phone: "+1 (213) 555-0777"
        },
        subtotal: 135,
        shippingCost: 0,
        total: 135,
        date: "June 14, 2026",
        fulfillmentStatuses: [
          { productId: 'tactical-cargo-pant', size: '32', colorName: 'Obsidian Black', status: 'Dispatched' }
        ]
      },
      {
        id: "ORD-724103",
        items: [
          {
            product: {
              id: 'cyber-refractor-sunglasses',
              name: 'REFRACTIVE V.1 BIO-ACETATE SHADES',
              price: 85,
              rating: 4.9,
              reviewCount: 142,
              images: ['https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80'],
              category: 'Accessories',
              description: 'Monolithic wrap-around sunglasses',
              sizes: ['One Size'],
              colors: [{ name: 'Clear Neon Green', value: '#22c55e' }],
              details: [],
              tags: [],
              inStock: true,
              vendorId: 'void-labs',
              vendorName: 'VOID LABS'
            },
            selectedSize: 'One Size',
            selectedColor: { name: 'Clear Neon Green', value: '#22c55e' },
            quantity: 1
          }
        ],
        shipping: {
          fullName: "Noah Westwood",
          email: "noah.westwood@vip.grails.com",
          address: "777 Streetwear Heights, District 9",
          city: "Los Angeles",
          postalCode: "90001",
          country: "United States",
          phone: "+1 (213) 555-0777"
        },
        subtotal: 85,
        shippingCost: 0,
        total: 85,
        date: "May 02, 2026",
        fulfillmentStatuses: [
          { productId: 'cyber-refractor-sunglasses', size: 'One Size', colorName: 'Clear Neon Green', status: 'Delivered' }
        ]
      }
    ];

    const mappedProducts = SEED_PRODUCTS.map((product) => {
      let vId = 'neo-grail';
      let vName = 'NEO.GRAIL';

      if (product.id === 'heavyweight-essentials' || product.id === 'brutalist-combat-boot' || product.id === 'puffer-vest-void') {
        vId = 'void-labs';
        vName = 'VOID LABS';
      } else if (product.id === 'tactical-cargo-pant' || product.id === 'utility-crossbody-bag') {
        vId = 'apex-archive';
        vName = 'APEX ARCHIVE';
      } else if (product.id === 'acid-wash-boxy-tee') {
        vId = 'sensei-couture';
        vName = 'SENSEI COUTURE';
      }

      return {
        ...product,
        vendorId: vId,
        vendorName: vName,
      };
    });

    localStorage.setItem('neo_grail_vendors', JSON.stringify(SEED_VENDORS));
    localStorage.setItem('neo_grail_products', JSON.stringify(mappedProducts));
    localStorage.setItem('neo_grail_orders', JSON.stringify(seedOrdersList));
    setVendors(SEED_VENDORS);
    setProducts(mappedProducts);
    setOrders(seedOrdersList);
    alert('Demo environment initialized. 4 preloaded designer labels and 8 active drop garments have been loaded.');
  };

  // Filter products pipeline
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.vendorName && product.vendorName.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'All' || product.category === selectedCategory;

    const matchesSize =
      selectedSize === 'All' || product.sizes.includes(selectedSize);

    const matchesColor =
      selectedColor === 'All' ||
      product.colors.some((c) => c.name.toLowerCase().includes(selectedColor.toLowerCase()));

    const matchesPrice =
      product.price >= priceRange[0] && product.price <= priceRange[1];

    return matchesSearch && matchesCategory && matchesSize && matchesColor && matchesPrice;
  });

  const cartTotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  // Dynamic SEO metadata based on current view/active product
  let seoTitle = 'NEO.GRAIL | Cyber-Minimalist Avant-Garde Streetwear';
  let seoDescription = 'Explore NEO.GRAIL, a curated multi-vendor marketplace featuring heavy-weight, cyber-minimalist, avant-garde streetwear. Discover technical drops, outerwear, and accessories.';

  if (activeProduct) {
    seoTitle = `${activeProduct.name} | NEO.GRAIL Streetwear`;
    seoDescription = `Shop ${activeProduct.name} on NEO.GRAIL. ${activeProduct.description || 'Exclusive technical drops.'} Only GH₵${activeProduct.price}. Secured with Cloud SQL.`;
  } else if (currentView === 'shop') {
    if (selectedCategory !== 'All') {
      seoTitle = `Shop ${selectedCategory.toUpperCase()} | NEO.GRAIL Streetwear`;
      seoDescription = `Browse high-end streetwear within the ${selectedCategory} archive on NEO.GRAIL. Find heavyweight drops, modular styles, and technical gear.`;
    } else {
      seoTitle = 'Shop Collection | NEO.GRAIL Streetwear';
      seoDescription = 'Browse our complete catalog of avant-garde apparel and tactical accessories. Filter by category, size, color, and price to find exclusive garments.';
    }
  } else if (currentView === 'cart-checkout') {
    seoTitle = 'Secure Checkout | NEO.GRAIL';
    seoDescription = 'Complete your purchase securely. Experience synchronized order creation, payment vaulting, and multi-vendor logs powered by Cloud SQL.';
  } else if (currentView === 'vendor-portal') {
    seoTitle = 'Vendor Portal & Console | NEO.GRAIL';
    seoDescription = 'Official merchant panel. Register brand storefronts, schedule inventory drops, fulfill orders, and track metrics in our decentralized developer-grade console.';
  }

  return (
    <div className="bg-black text-white min-h-screen font-sans selection:bg-emerald-400 selection:text-black">
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDescription} />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDescription} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDescription} />
      </Helmet>
      
      {/* Dynamic Navigation */}
      <Navbar
        currentView={currentView}
        setView={(view) => {
          setView(view);
          setActiveProduct(null); // auto-close details on view shift
        }}
        cart={cart}
        wishlist={wishlist}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        toggleCart={() => setCartDrawerOpen(true)}
        toggleWishlist={() => setWishlistDrawerOpen(true)}
        toggleAccount={() => setAccountDrawerOpen(true)}
        onOpenOrderTracker={() => {
          setTrackerOrderId('');
          setOrderTrackerOpen(true);
        }}
      />

      {/* Main Content Sections */}
      <main className="min-h-[80vh]">
        
        {/* If Active Product is set, prioritize showing the Details Page */}
        {activeProduct ? (
          <ProductDetails
            product={activeProduct}
            onBack={() => setActiveProduct(null)}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            isWishlisted={wishlist.some((item) => item.product.id === activeProduct.id)}
            onProductClick={(p) => setActiveProduct(p)}
            allProducts={products}
          />
        ) : (
          <>
            {/* VIEW: HOMEPAGE */}
            {currentView === 'home' && (
              <div id="home-view">
                
                {/* Hero Banner Section */}
                <Hero onShopClick={() => setView('shop')} />

                {products.length === 0 ? (
                  <section className="py-24 max-w-3xl mx-auto px-4 text-center" id="empty-storefront-banner">
                    <div className="w-20 h-20 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Building className="w-10 h-10 text-emerald-400" />
                    </div>
                    <h2 className="text-xl sm:text-2xl font-sans font-black uppercase tracking-widest text-white mb-3">
                      CLEAN PLATFORM DEPLOYED
                    </h2>
                    <p className="text-xs text-zinc-400 leading-relaxed max-w-md mx-auto mb-8 font-sans">
                      This streetwear marketplace is running in empty slate production mode. There are no active designer labels or listed drop items in the registry.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                      <button
                        onClick={() => setView('vendor-portal')}
                        className="w-full sm:w-auto px-6 py-3.5 bg-white text-black font-sans text-xs uppercase font-bold tracking-widest rounded-xl hover:bg-emerald-400 transition"
                      >
                        Register as Designer
                      </button>
                      <button
                        onClick={handleSeedDemoData}
                        className="w-full sm:w-auto px-6 py-3.5 bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white font-sans text-xs uppercase font-bold tracking-widest rounded-xl hover:bg-zinc-800 transition"
                      >
                        Seed Demo Sandbox
                      </button>
                    </div>
                  </section>
                ) : (
                  <>
                    {/* Featured Lookbook Collections */}
                    <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" id="featured-collections">
                  <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
                    <div>
                      <h2 className="text-2xl sm:text-4xl font-sans font-black uppercase tracking-tight text-white leading-none">
                        ARCHIVE COLLECTIONS
                      </h2>
                      <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mt-2">
                        Premium designs split into specialized aesthetics.
                      </p>
                    </div>
                    <button
                      onClick={() => setView('shop')}
                      className="group inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-emerald-400 hover:text-white transition mt-4 md:mt-0"
                    >
                      EXPLORE ALL FILES
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* Collection 1: Cyber Minimalist */}
                    <div
                      onClick={() => {
                        setSelectedCategory('Outerwear');
                        setView('shop');
                      }}
                      className="group relative h-96 rounded-3xl overflow-hidden cursor-pointer border border-zinc-900 hover:border-zinc-700 transition duration-500"
                      id="collection-cyber-minimalist"
                    >
                      <img
                        src={CYBER_MINIMALIST_IMAGE}
                        alt="Cyber Minimalist Collection"
                        className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                      <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end">
                        <div>
                          <span className="text-[10px] font-mono tracking-widest text-emerald-400 uppercase font-black block mb-1">
                            COUTURE DROP 01
                          </span>
                          <h3 className="text-xl sm:text-2xl font-sans font-black text-white uppercase">
                            CYBER MINIMALIST
                          </h3>
                        </div>
                        <span className="h-10 w-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white group-hover:bg-emerald-400 group-hover:text-black transition">
                          →
                        </span>
                      </div>
                    </div>

                    {/* Collection 2: Heavyweight Streetwear */}
                    <div
                      onClick={() => {
                        setSelectedCategory('Outerwear');
                        setView('shop');
                      }}
                      className="group relative h-96 rounded-3xl overflow-hidden cursor-pointer border border-zinc-900 hover:border-zinc-700 transition duration-500"
                      id="collection-heavyweight-streetwear"
                    >
                      <img
                        src={HEAVYWEIGHT_STREETWEAR_IMAGE}
                        alt="Heavyweight Streetwear Essentials"
                        className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                      <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end">
                        <div>
                          <span className="text-[10px] font-mono tracking-widest text-emerald-400 uppercase font-black block mb-1">
                            COUTURE DROP 02
                          </span>
                          <h3 className="text-xl sm:text-2xl font-sans font-black text-white uppercase">
                            HEAVYWEIGHT ESSENTIALS
                          </h3>
                        </div>
                        <span className="h-10 w-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white group-hover:bg-emerald-400 group-hover:text-black transition">
                          →
                        </span>
                      </div>
                    </div>

                  </div>
                </section>

                {/* Trending products grid */}
                <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-black" id="trending-products">
                  <div className="mb-10 text-center">
                    <h2 className="text-2xl sm:text-4xl font-sans font-black uppercase tracking-tight text-white leading-none">
                      TRENDING VAULT
                    </h2>
                    <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mt-2">
                      High-demand archives voted by our streetwear catalog.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.filter((p) => p.isTrending).slice(0, 4).map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onProductClick={(p) => setActiveProduct(p)}
                        onAddToCart={handleAddToCart}
                        onToggleWishlist={handleToggleWishlist}
                        isWishlisted={wishlist.some((item) => item.product.id === product.id)}
                      />
                    ))}
                  </div>
                </section>

                {/* New Arrivals Grid */}
                <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-zinc-900" id="new-arrivals">
                  <div className="mb-10 text-center">
                    <h2 className="text-2xl sm:text-4xl font-sans font-black uppercase tracking-tight text-white leading-none">
                      FRESH ARRIVALS
                    </h2>
                    <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mt-2">
                      Newly added premium products for our street community.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.filter((p) => p.isNew).slice(0, 4).map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onProductClick={(p) => setActiveProduct(p)}
                        onAddToCart={handleAddToCart}
                        onToggleWishlist={handleToggleWishlist}
                        isWishlisted={wishlist.some((item) => item.product.id === product.id)}
                      />
                    ))}
                  </div>
                </section>

                {/* Best Sellers Grid */}
                <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-zinc-900" id="best-sellers">
                  <div className="mb-10 text-center">
                    <h2 className="text-2xl sm:text-4xl font-sans font-black uppercase tracking-tight text-white leading-none">
                      BEST SELLERS
                    </h2>
                    <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mt-2">
                      Timeless classics that defined our brand's voice.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.filter((p) => p.isBestSeller).slice(0, 4).map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onProductClick={(p) => setActiveProduct(p)}
                        onAddToCart={handleAddToCart}
                        onToggleWishlist={handleToggleWishlist}
                        isWishlisted={wishlist.some((item) => item.product.id === product.id)}
                      />
                    ))}
                  </div>
                </section>

                {/* Lookbook Video / Visual Aesthetic block */}
                <section className="py-20 bg-zinc-950 border-t border-zinc-900 text-center" id="aesthetic-callout">
                  <div className="max-w-3xl mx-auto px-4">
                    <span className="text-[10px] font-mono tracking-widest uppercase text-emerald-400 block mb-4">
                      AUTHENTICITY & DESIGN
                    </span>
                    <blockquote className="text-xl sm:text-3xl font-sans italic tracking-wide text-zinc-200 mb-8">
                      "Fashion is not about conformity. Streetwear is an armor, a declaration of belonging to an unyielding collective that shapes tomorrow."
                    </blockquote>
                    <p className="text-zinc-500 font-sans text-xs">
                      — Team NEO.GRAIL Studio Labs, New York
                    </p>
                  </div>
                </section>

                {/* Editorial newsletter signup */}
                <Newsletter />
              </>
            )}

              </div>
            )}

            {/* VIEW: SHOP PAGE */}
            {currentView === 'shop' && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10" id="shop-view">
                
                {/* Search query tag helper */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-900 pb-6 mb-8 gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-4xl font-sans font-black uppercase tracking-tight">
                      ALL GRAILS VAULT
                    </h1>
                    <p className="text-xs font-mono text-zinc-500 uppercase tracking-widest mt-1">
                      {filteredProducts.length} items decrypted
                    </p>
                  </div>

                  {/* Active filters summary */}
                  <div className="flex flex-wrap items-center gap-2 text-xs font-sans">
                    {selectedCategory !== 'All' && (
                      <span className="px-3 py-1 bg-zinc-900 rounded-full border border-zinc-800 text-zinc-300">
                        Cat: <span className="text-white font-bold">{selectedCategory}</span>
                      </span>
                    )}
                    {selectedSize !== 'All' && (
                      <span className="px-3 py-1 bg-zinc-900 rounded-full border border-zinc-800 text-zinc-300">
                        Size: <span className="text-white font-bold">{selectedSize}</span>
                      </span>
                    )}
                    {selectedColor !== 'All' && (
                      <span className="px-3 py-1 bg-zinc-900 rounded-full border border-zinc-800 text-zinc-300">
                        Color: <span className="text-white font-bold">{selectedColor}</span>
                      </span>
                    )}
                    {(selectedCategory !== 'All' || selectedSize !== 'All' || selectedColor !== 'All') && (
                      <button
                        onClick={handleClearFilters}
                        className="text-xs font-mono text-emerald-400 hover:text-white transition uppercase tracking-wider"
                      >
                        [Clear]
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
                  
                  {/* Filters column (lg: 3 cols) */}
                  <div className="lg:col-span-3">
                    <Filters
                      selectedCategory={selectedCategory}
                      setSelectedCategory={setSelectedCategory}
                      selectedSize={selectedSize}
                      setSelectedSize={setSelectedSize}
                      selectedColor={selectedColor}
                      setSelectedColor={setSelectedColor}
                      priceRange={priceRange}
                      setPriceRange={setPriceRange}
                      onClearFilters={handleClearFilters}
                    />
                  </div>

                  {/* Product items grid column (lg: 9 cols) */}
                  <div className="lg:col-span-9">
                    {filteredProducts.length === 0 ? (
                      <div className="text-center py-24 bg-zinc-950/40 border border-zinc-900 rounded-3xl" id="no-products-view">
                        <ShoppingBag className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                        <h3 className="text-base font-sans font-bold uppercase text-white mb-2">No Grails Decoded</h3>
                        <p className="text-xs font-sans text-zinc-500 max-w-sm mx-auto">No products fit your precise filter setup. Modify your tags or click reset.</p>
                        <button
                          onClick={handleClearFilters}
                          className="mt-6 px-5 py-2.5 bg-white text-black font-mono text-xs uppercase font-bold rounded-xl hover:bg-emerald-400 transition"
                        >
                          Clear Filters
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6" id="products-catalog-grid">
                        {filteredProducts.map((product) => (
                          <ProductCard
                            key={product.id}
                            product={product}
                            onProductClick={(p) => setActiveProduct(p)}
                            onAddToCart={handleAddToCart}
                            onToggleWishlist={handleToggleWishlist}
                            isWishlisted={wishlist.some((item) => item.product.id === product.id)}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                </div>

              </div>
            )}

            {/* VIEW: CART & CHECKOUT PAGE */}
            {currentView === 'cart-checkout' && (
              <CartCheckout
                cart={cart}
                onUpdateQuantity={handleUpdateQuantity}
                onRemoveItem={handleRemoveItem}
                onClearCart={handleClearCart}
                setView={setView}
                onPlaceOrder={handlePlaceOrder}
                onTrackOrder={(orderId) => {
                  setTrackerOrderId(orderId);
                  setOrderTrackerOpen(true);
                }}
                savedPaymentMethods={savedPaymentMethods}
                onSavePaymentMethod={handleAddPaymentMethod}
              />
            )}

            {/* VIEW: VENDOR PORTAL / BACKEND */}
            {currentView === 'vendor-portal' && (
              <VendorPortal
                vendors={vendors}
                currentVendor={currentVendor}
                onLoginAsVendor={handleLoginAsVendor}
                onRegisterVendor={handleRegisterVendor}
                onUpdateVendorProfile={handleUpdateVendorProfile}
                products={products}
                onAddProduct={handleAddProduct}
                onEditProduct={handleEditProduct}
                onDeleteProduct={handleDeleteProduct}
                orders={orders}
                onUpdateFulfillment={handleUpdateFulfillment}
                setView={setView}
                onDeleteVendor={handleDeleteVendor}
                onPurgeAllVendors={handlePurgeAllData}
              />
            )}
          </>
        )}

      </main>

      {/* Modern footer */}
      <Footer setView={(view) => {
        setView(view);
        setActiveProduct(null);
      }} />

      {/* DRAWER: SECURE SHOPPING BAG */}
      <AnimatePresence>
        {cartDrawerOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setCartDrawerOpen(false)}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />
            {/* Slide-out Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed inset-y-0 right-0 max-w-md w-full bg-zinc-950 border-l border-zinc-900 z-50 p-6 flex flex-col shadow-2xl"
              id="cart-drawer-panel"
            >
              <div className="flex justify-between items-center pb-5 border-b border-zinc-900 mb-6">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-emerald-400" />
                  <span className="font-sans font-black uppercase tracking-wider text-sm">Bag Drawer</span>
                </div>
                <button
                  onClick={() => setCartDrawerOpen(false)}
                  className="p-1 text-zinc-500 hover:text-white transition"
                  aria-label="Close Cart"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items scroll block */}
              <div className="flex-grow overflow-y-auto space-y-4 pr-1">
                {cart.length === 0 ? (
                  <div className="text-center py-20 text-zinc-500 font-sans text-xs">
                    Your shopping bag is completely empty. <br />
                    Secure some styles first!
                  </div>
                ) : (
                  cart.map((item, index) => (
                    <div key={`${item.product.id}-${item.selectedSize}`} className="flex gap-4 p-3 bg-zinc-900/30 border border-zinc-900 rounded-xl">
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-16 h-20 rounded-lg object-cover shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0 flex-grow">
                        <span className="block text-xs font-sans font-bold text-white uppercase truncate">
                          {item.product.name}
                        </span>
                        <span className="block text-[10px] font-mono text-zinc-500 uppercase mt-1">
                          Size: {item.selectedSize} | Qty: {item.quantity}
                        </span>
                        <div className="flex items-center justify-between mt-2">
                          <span className="text-xs font-mono font-bold text-emerald-400">
                            GH₵{item.product.price * item.quantity}
                          </span>
                          <button
                            onClick={() => handleRemoveItem(index)}
                            className="p-1 text-rose-500 hover:text-rose-400 transition"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Totals & Proceed trigger */}
              {cart.length > 0 && (
                <div className="border-t border-zinc-900 pt-6 mt-6 space-y-4">
                  <div className="flex justify-between items-baseline text-xs font-sans text-zinc-400">
                    <span>Bag Total</span>
                    <span className="text-lg font-sans font-black text-white font-mono">GH₵{cartTotal}</span>
                  </div>
                  <button
                    onClick={() => {
                      setCartDrawerOpen(false);
                      setView('cart-checkout');
                    }}
                    className="w-full py-3.5 bg-white text-black hover:bg-emerald-400 font-sans text-xs uppercase font-bold tracking-widest rounded-xl transition flex items-center justify-center gap-2"
                  >
                    SECURE CHECKOUT
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* DRAWER: WISHLIST SAVED ARCHIVES */}
      <AnimatePresence>
        {wishlistDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setWishlistDrawerOpen(false)}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed inset-y-0 right-0 max-w-md w-full bg-zinc-950 border-l border-zinc-900 z-50 p-6 flex flex-col shadow-2xl"
              id="wishlist-drawer-panel"
            >
              <div className="flex justify-between items-center pb-5 border-b border-zinc-900 mb-6">
                <div className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-rose-500 fill-current" />
                  <span className="font-sans font-black uppercase tracking-wider text-sm">Saved Grails</span>
                </div>
                <button
                  onClick={() => setWishlistDrawerOpen(false)}
                  className="p-1 text-zinc-500 hover:text-white transition"
                  aria-label="Close Wishlist"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-grow overflow-y-auto space-y-4 pr-1">
                {wishlist.length === 0 ? (
                  <div className="text-center py-20 text-zinc-500 font-sans text-xs">
                    Your Saved list is clean. <br />
                    Heart some files to build your look.
                  </div>
                ) : (
                  wishlist.map((item) => (
                    <div
                      key={item.product.id}
                      onClick={() => {
                        setActiveProduct(item.product);
                        setWishlistDrawerOpen(false);
                      }}
                      className="flex gap-4 p-3 bg-zinc-900/30 border border-zinc-900 rounded-xl cursor-pointer hover:border-zinc-700 transition"
                    >
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-16 h-20 rounded-lg object-cover shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0 flex-grow">
                        <span className="block text-xs font-sans font-bold text-white uppercase truncate group-hover:text-emerald-400">
                          {item.product.name}
                        </span>
                        <span className="block text-[10px] font-mono text-zinc-500 uppercase mt-1">
                          {item.product.category}
                        </span>
                        <span className="block text-xs font-mono font-bold text-white mt-1">
                          GH₵{item.product.price}
                        </span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleWishlist(item.product);
                        }}
                        className="p-1 self-center text-rose-500 hover:text-rose-400 transition"
                        aria-label="Remove wishlist"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* DRAWER: USER VIP ACCOUNT MODAL */}
      <AnimatePresence>
        {accountDrawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              exit={{ opacity: 0 }}
              onClick={() => setAccountDrawerOpen(false)}
              className="fixed inset-0 bg-black z-50 cursor-pointer"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed inset-y-0 right-0 max-w-md w-full bg-zinc-950 border-l border-zinc-900 z-50 p-6 flex flex-col shadow-2xl"
              id="account-drawer-panel"
            >
              <div className="flex justify-between items-center pb-5 border-b border-zinc-900 mb-6">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-emerald-400" />
                  <span className="font-sans font-black uppercase tracking-wider text-sm">Account Vault</span>
                </div>
                <button
                  onClick={() => setAccountDrawerOpen(false)}
                  className="p-1 text-zinc-500 hover:text-white transition"
                  aria-label="Close Account"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-grow overflow-y-auto space-y-6">
                
                {/* Dynamic Profile Card with Firebase Auth */}
                {authLoading ? (
                  <div className="text-center p-8 bg-zinc-900/30 border border-zinc-900 rounded-2xl animate-pulse">
                    <div className="w-16 h-16 bg-zinc-800 rounded-full mx-auto mb-3"></div>
                    <div className="h-4 bg-zinc-800 rounded w-1/2 mx-auto mb-2"></div>
                    <div className="h-3 bg-zinc-800 rounded w-1/3 mx-auto"></div>
                  </div>
                ) : user ? (
                  <div className="text-center p-6 bg-zinc-900/30 border border-zinc-900 rounded-2xl relative group">
                    {user.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={user.displayName || 'User'}
                        className="w-16 h-16 rounded-full border border-zinc-700 mx-auto mb-3 object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-16 h-16 bg-emerald-500/20 border border-emerald-500 text-emerald-400 rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-3">
                        {user.displayName ? user.displayName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : user.email?.slice(0, 2).toUpperCase() || 'U'}
                      </div>
                    )}
                    <h3 className="font-sans font-bold text-sm text-white uppercase">{user.displayName || 'STREETWEAR VIP'}</h3>
                    <p className="text-[10px] font-mono text-zinc-400 mt-1 uppercase">{user.email}</p>
                    <p className="text-[8px] font-mono text-zinc-500 mt-0.5">SECURED WITH CLOUD SQL & FIREBASE</p>
                    
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500 rounded-full mt-3">
                      <Sparkles className="w-3 h-3 text-emerald-400" />
                      <span className="text-[9px] font-mono uppercase text-emerald-400 font-bold">STREET VIP GOLD</span>
                    </div>

                    <button
                      onClick={handleSignOut}
                      className="mt-4 w-full py-2 bg-zinc-900 hover:bg-rose-950/40 border border-zinc-800 hover:border-rose-900/50 text-zinc-400 hover:text-rose-400 font-sans text-[10px] uppercase font-bold tracking-widest rounded-lg transition-all duration-200 flex items-center justify-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      SIGN OUT SECURELY
                    </button>
                  </div>
                ) : (
                  <div className="p-5 bg-zinc-900/40 border border-zinc-900 rounded-2xl space-y-4">
                    {/* Header with Title & Tabs */}
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <h3 className="font-sans font-black text-xs text-white uppercase tracking-wider">SECURE CLIENT VAULT</h3>
                        <span className="text-[8px] font-mono bg-zinc-800 border border-zinc-700 text-zinc-400 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">AES-256</span>
                      </div>
                      
                      {/* Segmented control tabs */}
                      <div className="flex bg-zinc-950 p-1 rounded-lg border border-zinc-900">
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab('email');
                            setAuthError('');
                          }}
                          className={`flex-1 py-1.5 rounded-md text-[9px] font-mono font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            authTab === 'email'
                              ? 'bg-zinc-900 text-emerald-400 shadow-sm border border-zinc-800'
                              : 'text-zinc-500 hover:text-zinc-350'
                          }`}
                        >
                          <Mail className="w-3 h-3" />
                          Email Auth
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthTab('phone');
                            setAuthError('');
                          }}
                          className={`flex-1 py-1.5 rounded-md text-[9px] font-mono font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            authTab === 'phone'
                              ? 'bg-zinc-900 text-emerald-400 shadow-sm border border-zinc-800'
                              : 'text-zinc-500 hover:text-zinc-350'
                          }`}
                        >
                          <Phone className="w-3 h-3" />
                          Phone Auth
                        </button>
                      </div>
                    </div>

                    {/* Authentication Error Banner */}
                    {authError && (
                      <div className="p-2.5 bg-rose-950/40 border border-rose-900/50 rounded-lg text-rose-400 text-[10px] font-sans leading-relaxed flex items-start gap-1.5">
                        <span className="font-bold select-none text-rose-500">⚠</span>
                        <div className="flex-1">
                          <span className="uppercase font-mono font-black text-[9px] tracking-wider block">AUTH_ERROR:</span>
                          {authError}
                        </div>
                      </div>
                    )}

                    {/* Email Authentication form */}
                    {authTab === 'email' && (
                      <form onSubmit={handleEmailAuth} className="space-y-3">
                        {authMode === 'signup' && (
                          <div className="space-y-1">
                            <label className="block text-[8px] font-mono text-zinc-500 uppercase tracking-widest">Full Name</label>
                            <input
                              type="text"
                              value={displayNameInput}
                              onChange={(e) => setDisplayNameInput(e.target.value)}
                              placeholder="ALEX RIVERA"
                              className="w-full px-3 py-2 bg-zinc-950 border border-zinc-900 focus:border-emerald-400 rounded-lg text-xs font-sans text-white uppercase placeholder-zinc-700 outline-none transition"
                            />
                          </div>
                        )}
                        <div className="space-y-1">
                          <label className="block text-[8px] font-mono text-zinc-500 uppercase tracking-widest">Email Address</label>
                          <input
                            type="email"
                            value={emailInput}
                            onChange={(e) => setEmailInput(e.target.value)}
                            placeholder="alex@techmail.com"
                            className="w-full px-3 py-2 bg-zinc-950 border border-zinc-900 focus:border-emerald-400 rounded-lg text-xs font-sans text-white placeholder-zinc-700 outline-none transition"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[8px] font-mono text-zinc-500 uppercase tracking-widest">Password</label>
                          <input
                            type="password"
                            value={passwordInput}
                            onChange={(e) => setPasswordInput(e.target.value)}
                            placeholder="••••••••"
                            className="w-full px-3 py-2 bg-zinc-950 border border-zinc-900 focus:border-emerald-400 rounded-lg text-xs font-sans text-white placeholder-zinc-700 outline-none transition"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={authLoading}
                          className="w-full py-2 bg-emerald-400 hover:bg-emerald-300 disabled:bg-emerald-500/50 text-black font-sans text-[10px] uppercase font-black tracking-widest rounded-lg transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          {authLoading ? (
                            <span className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                          ) : authMode === 'signup' ? (
                            'CREATE EMAIL ACCOUNT'
                          ) : (
                            'SIGN IN WITH EMAIL'
                          )}
                        </button>

                        <div className="text-center pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setAuthMode(authMode === 'signin' ? 'signup' : 'signin');
                              setAuthError('');
                            }}
                            className="text-[9px] font-mono uppercase text-zinc-500 hover:text-emerald-400 transition font-bold cursor-pointer"
                          >
                            {authMode === 'signin'
                              ? "Don't have an account? Sign Up"
                              : "Already have an account? Sign In"}
                          </button>
                        </div>
                      </form>
                    )}

                    {/* Phone Authentication form */}
                    {authTab === 'phone' && (
                      <div className="space-y-3">
                        {phoneStep === 'input' ? (
                          <form onSubmit={handlePhoneAuthSubmit} className="space-y-3">
                            <div className="space-y-1">
                              <label className="block text-[8px] font-mono text-zinc-500 uppercase tracking-widest">Mobile Phone Number</label>
                              <input
                                type="tel"
                                value={phoneInput}
                                onChange={(e) => setPhoneInput(e.target.value)}
                                placeholder="+1 (555) 019-9922"
                                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-900 focus:border-emerald-400 rounded-lg text-xs font-sans text-white placeholder-zinc-700 outline-none transition"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={authLoading}
                              className="w-full py-2 bg-emerald-400 hover:bg-emerald-300 disabled:bg-emerald-500/50 text-black font-sans text-[10px] uppercase font-black tracking-widest rounded-lg transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              {authLoading ? (
                                <span className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                              ) : (
                                'SEND VERIFICATION SMS'
                              )}
                            </button>
                          </form>
                        ) : (
                          <form onSubmit={handlePhoneVerifySubmit} className="space-y-3">
                            <div className="bg-emerald-500/5 border border-emerald-500/20 p-2.5 rounded-lg text-center">
                              <span className="block text-[9px] font-mono text-emerald-400 uppercase font-bold tracking-wider mb-1">🔐 SIMULATED SMS SENT</span>
                              <span className="block text-[8px] font-mono text-zinc-500 uppercase leading-normal">
                                Standard SMS gateway is simulated inside sandbox preview. Enter code <strong className="text-emerald-400">123456</strong> below to authorize.
                              </span>
                            </div>

                            <div className="space-y-1">
                              <label className="block text-[8px] font-mono text-zinc-500 uppercase tracking-widest">6-Digit SMS Code</label>
                              <input
                                type="text"
                                maxLength={6}
                                value={verificationCodeInput}
                                onChange={(e) => setVerificationCodeInput(e.target.value)}
                                placeholder="123456"
                                className="w-full px-3 py-2 bg-zinc-950 border border-zinc-900 focus:border-emerald-400 rounded-lg text-xs font-mono text-center text-white placeholder-zinc-700 outline-none tracking-widest transition"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={authLoading}
                              className="w-full py-2 bg-emerald-400 hover:bg-emerald-300 disabled:bg-emerald-500/50 text-black font-sans text-[10px] uppercase font-black tracking-widest rounded-lg transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              {authLoading ? (
                                <span className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
                              ) : (
                                'CONFIRM CODE & LOG IN'
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setPhoneStep('input');
                                setAuthError('');
                              }}
                              className="w-full py-1.5 text-zinc-500 hover:text-white transition-colors flex items-center justify-center gap-1 text-[8px] font-mono uppercase font-black cursor-pointer"
                            >
                              <ChevronLeft className="w-3 h-3" />
                              Back to phone input
                            </button>
                          </form>
                        )}
                      </div>
                    )}

                    {/* Horizontal Divider */}
                    <div className="relative flex py-1 items-center">
                      <div className="flex-grow border-t border-zinc-900/60"></div>
                      <span className="flex-shrink mx-3.5 text-[7px] font-mono text-zinc-600 uppercase tracking-widest font-black">OR SYNC INSTANTLY</span>
                      <div className="flex-grow border-t border-zinc-900/60"></div>
                    </div>

                    {/* External integrations */}
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={handleGoogleSignIn}
                        className="w-full py-2.5 bg-white hover:bg-emerald-400 text-black font-sans text-[10px] uppercase font-black tracking-widest rounded-lg transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
                      >
                        <LogIn className="w-4 h-4" />
                        SIGN IN WITH GOOGLE
                      </button>
                      <button
                        type="button"
                        onClick={handleSandboxLogin}
                        className="w-full py-2 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-350 font-sans text-[9px] uppercase font-black tracking-widest rounded-lg transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                        USE SANDBOX DEVELOPER PROFILE
                      </button>
                    </div>
                  </div>
                )}

                {/* VIP Perks coupons */}
                <div className="space-y-3">
                  <h4 className="text-xs font-sans font-bold uppercase tracking-widest text-zinc-400">VIP Coupons</h4>
                  <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="block text-xs font-sans font-bold text-white uppercase">DROPFIRST Access</span>
                      <span className="block text-[9px] font-mono text-zinc-500 uppercase mt-0.5">Use on checkout for -15% off</span>
                    </div>
                    <Ticket className="w-5 h-5 text-emerald-400" />
                  </div>
                </div>

                {/* Payment Vault section */}
                <div className="space-y-3" id="drawer-payment-vault-section">
                  <div className="flex justify-between items-center">
                    <h4 className="text-xs font-sans font-bold uppercase tracking-widest text-zinc-400">Payment Vault</h4>
                    <button
                      onClick={() => setDrawerAddCardOpen(!drawerAddCardOpen)}
                      className="text-[10px] font-mono text-emerald-400 hover:text-emerald-300 transition uppercase font-bold flex items-center gap-1"
                      id="drawer-toggle-add-card-btn"
                    >
                      {drawerAddCardOpen ? '[Cancel]' : '[+ Add Card]'}
                    </button>
                  </div>

                  {drawerAddCardOpen && (
                    <motion.form
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      onSubmit={handleDrawerAddCardSubmit}
                      className="p-4 bg-zinc-900 border border-zinc-800 rounded-xl space-y-3.5 text-left overflow-hidden"
                      id="drawer-add-card-form"
                    >
                      <h5 className="text-[10px] font-sans font-black uppercase text-zinc-300 tracking-wider">Add Saved Card</h5>
                      
                      {addCardError && (
                        <div className="text-[10px] font-mono text-rose-500 font-bold bg-rose-500/10 border border-rose-500/20 px-2.5 py-1.5 rounded">
                          {addCardError}
                        </div>
                      )}

                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase tracking-widest text-zinc-500 font-bold">
                          Card Number
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={19}
                          value={newCardNumber}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
                            setNewCardNumber(val);
                          }}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-[11px] text-white focus:outline-none focus:border-emerald-400 font-mono"
                          placeholder="4111  2222  3333  4444"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[8px] font-mono uppercase tracking-widest text-zinc-500 font-bold">
                          Cardholder Name
                        </label>
                        <input
                          type="text"
                          required
                          value={newCardName}
                          onChange={(e) => setNewCardName(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-[11px] text-white focus:outline-none focus:border-emerald-400 font-sans uppercase"
                          placeholder="Noah Westwood"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="block text-[8px] font-mono uppercase tracking-widest text-zinc-500 font-bold">
                            Expiry (MM/YY)
                          </label>
                          <input
                            type="text"
                            required
                            maxLength={5}
                            value={newExpiryDate}
                            onChange={(e) => {
                              let val = e.target.value;
                              if (val.length === 2 && !val.includes('/')) {
                                val += '/';
                              }
                              setNewExpiryDate(val);
                            }}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-[11px] text-white focus:outline-none focus:border-emerald-400 font-mono"
                            placeholder="12/29"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[8px] font-mono uppercase tracking-widest text-zinc-500 font-bold">
                            CVV
                          </label>
                          <input
                            type="password"
                            required
                            maxLength={4}
                            value={newCvv}
                            onChange={(e) => setNewCvv(e.target.value)}
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-[11px] text-white focus:outline-none focus:border-emerald-400 font-mono"
                            placeholder="•••"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2 bg-white hover:bg-emerald-400 text-black font-sans text-[10px] uppercase font-bold tracking-widest rounded-lg transition duration-200"
                        id="drawer-add-card-submit-btn"
                      >
                        SAVE CARD
                      </button>
                    </motion.form>
                  )}

                  <div className="space-y-2">
                    {savedPaymentMethods.length === 0 ? (
                      <div className="p-4 border border-zinc-900 border-dashed rounded-xl text-center text-zinc-500 text-[10px] font-sans">
                        No saved credit cards. Add one for quick checkout.
                      </div>
                    ) : (
                      savedPaymentMethods.map((method) => {
                        const isMasked = method.cardNumber.startsWith('•');
                        const last4 = isMasked 
                          ? method.cardNumber.replace(/\s/g, '').slice(-4)
                          : method.cardNumber.replace(/\s/g, '').slice(-4);
                        
                        return (
                          <div
                            key={method.id}
                            className={`p-4 rounded-xl border flex items-center justify-between transition ${
                              method.isDefault 
                                ? 'bg-zinc-900/60 border-emerald-500/40 shadow-sm shadow-emerald-500/5' 
                                : 'bg-zinc-900/20 border-zinc-900 hover:border-zinc-800'
                            }`}
                            id={`drawer-saved-card-${method.id}`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <CreditCard className={`w-5 h-5 shrink-0 ${method.isDefault ? 'text-emerald-400' : 'text-zinc-500'}`} />
                              <div className="min-w-0 text-left">
                                <span className="block text-xs font-sans font-bold text-white uppercase tracking-wider">
                                  •••• •••• •••• {last4}
                                </span>
                                <span className="block text-[9px] font-mono text-zinc-500 mt-0.5 uppercase truncate">
                                  {method.cardName} &bull; {method.expiryDate}
                                </span>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2 shrink-0">
                              {!method.isDefault && (
                                <button
                                  onClick={() => handleSetDefaultPaymentMethod(method.id)}
                                  className="text-[9px] font-mono text-zinc-500 hover:text-emerald-400 transition uppercase font-bold"
                                  title="Set as Default"
                                >
                                  [Set Default]
                                </button>
                              )}
                              {method.isDefault && (
                                <span className="text-[8px] font-mono px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded text-emerald-400 font-bold uppercase">
                                  Default
                                </span>
                              )}
                              <button
                                onClick={() => handleRemovePaymentMethod(method.id)}
                                className="p-1 text-zinc-500 hover:text-rose-400 transition"
                                aria-label="Delete Card"
                                id={`delete-card-${method.id}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Past Order History simulation */}
                <div className="space-y-3">
                  <h4 className="text-xs font-sans font-bold uppercase tracking-widest text-zinc-400">Order Archives</h4>
                  <div className="space-y-2.5">
                    <div 
                      onClick={() => {
                        setAccountDrawerOpen(false);
                        setTrackerOrderId('ORD-942851');
                        setOrderTrackerOpen(true);
                      }}
                      className="p-4 bg-zinc-900/20 border border-zinc-900 hover:border-zinc-700 rounded-xl text-xs space-y-2 cursor-pointer transition text-left"
                      id="vault-order-942851"
                    >
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-zinc-500">ORD-942851</span>
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          SHIPPED <ArrowRight className="w-2.5 h-2.5" />
                        </span>
                      </div>
                      <div className="font-sans font-bold text-zinc-300">NEO-UTILITY STRUCTURAL CARGO PANTS</div>
                      <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                        <span>JUNE 14, 2026</span>
                        <span className="text-white">GH₵135.00</span>
                      </div>
                    </div>
                    
                    <div 
                      onClick={() => {
                        setAccountDrawerOpen(false);
                        setTrackerOrderId('ORD-724103');
                        setOrderTrackerOpen(true);
                      }}
                      className="p-4 bg-zinc-900/20 border border-zinc-900 hover:border-zinc-700 rounded-xl text-xs space-y-2 cursor-pointer transition text-left"
                      id="vault-order-724103"
                    >
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-zinc-500">ORD-724103</span>
                        <span className="text-zinc-400 font-bold flex items-center gap-1">
                          DELIVERED <ArrowRight className="w-2.5 h-2.5" />
                        </span>
                      </div>
                      <div className="font-sans font-bold text-zinc-300">REFRACTIVE V.1 BIO-ACETATE SHADES</div>
                      <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                        <span>MAY 02, 2026</span>
                        <span className="text-white">GH₵85.00</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Secure Partner Link */}
                <div className="pt-4 border-t border-zinc-900 space-y-3">
                  <button
                    onClick={() => {
                      setAccountDrawerOpen(false);
                      setView('vendor-portal');
                    }}
                    className="w-full py-3.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 hover:text-white font-sans text-[10px] uppercase font-bold tracking-widest rounded-xl transition duration-300 flex items-center justify-center gap-2"
                    id="account-vendor-hub-link"
                  >
                    <Lock className="w-3.5 h-3.5 text-zinc-500" />
                    Internal Partner Portal
                  </button>

                  <div className="pt-2 border-t border-zinc-900/50 space-y-2">
                    <span className="block text-[8px] font-mono uppercase tracking-widest text-zinc-500 font-bold text-center">
                      Sandbox Database Console
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          setAccountDrawerOpen(false);
                          handlePurgeAllData();
                        }}
                        className="py-2.5 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/40 text-[9px] uppercase font-mono tracking-wider text-rose-400 rounded-lg transition duration-200 flex items-center justify-center gap-1"
                        id="drawer-purge-btn"
                      >
                        <Trash2 className="w-3 h-3" />
                        Purge
                      </button>
                      <button
                        onClick={() => {
                          setAccountDrawerOpen(false);
                          handleSeedDemoData();
                        }}
                        className="py-2.5 bg-emerald-950/20 hover:bg-emerald-950/40 border border-emerald-900/40 text-[9px] uppercase font-mono tracking-wider text-emerald-400 rounded-lg transition duration-200 flex items-center justify-center gap-1"
                        id="drawer-seed-btn"
                      >
                        <Sparkles className="w-3 h-3" />
                        Seed
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Dynamic Order Status Tracker Modal */}
      <OrderTracker
        isOpen={orderTrackerOpen}
        onClose={() => {
          setOrderTrackerOpen(false);
          setTrackerOrderId('');
        }}
        orders={orders}
        prefilledOrderId={trackerOrderId}
      />

      {/* Vercel Web Analytics */}
      <Analytics />

    </div>
  );
}
