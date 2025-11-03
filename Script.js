// Cache DOM queries for better performance
const words = document.querySelectorAll(".word");
if (words.length > 0) {
  words.forEach((word) => {
    let letters = word.textContent.split("");
    word.textContent = "";
    letters.forEach((letter) => {
      let span = document.createElement("span");
      span.textContent = letter;
      span.className = "letter";
      word.append(span);
    });
  });

  let currentWordIndex = 0;
  let maxWordIndex = words.length - 1;
  words[currentWordIndex].style.opacity = "1";

  let changeText = () => {
    let currentWord = words[currentWordIndex];
    let nextWord =
      currentWordIndex === maxWordIndex
        ? words[0]
        : words[currentWordIndex + 1];

    Array.from(currentWord.children).forEach((letter, i) => {
      setTimeout(() => {
        letter.className = "letter out";
      }, i * 80);
    });

    nextWord.style.opacity = "1";
    Array.from(nextWord.children).forEach((letter, i) => {
      letter.className = "letter behind";
      setTimeout(() => {
        letter.className = "letter in";
      }, 340 + i * 80);
    });

    currentWordIndex =
      currentWordIndex === maxWordIndex ? 0 : currentWordIndex + 1;
  };

  changeText();
  setInterval(changeText, 3000);
}

// دائرة الشيل //////////////////
const circles = document.querySelectorAll(".circle");
if (circles.length > 0) {
  circles.forEach((elem) => {
    var dots = parseInt(elem.getAttribute("data-dots")); // تحويل إلى رقم
    var marked = parseInt(elem.getAttribute("data-percent")); // تحويل إلى
    var percent = Math.floor((dots * marked) / 100);
    var points = "";
    var rotate = 360 / dots;

    for (let i = 0; i < dots; i++) {
      points += `<div class="points" style="--i:${i}; --rot:${rotate}deg"></div>`; // تصحيح
    }

    elem.innerHTML = points;
    const pointsMarked = elem.querySelectorAll(".points");
    for (let i = 0; i < percent; i++) {
      pointsMarked[i].classList.add("marked");
    }
  });
}

//active menu//////////////////////
// Cache DOM elements for better performance
const menuLi = document.querySelectorAll("header ul li a");
const header = document.querySelector("header");
const scrollProgress = document.querySelector(".scroll-progress");
const scrollToTopBtn = document.getElementById("scroll-to-top");
const menuIcon = document.getElementById("menu-icon");
const navlist = document.querySelector(".navlist");
const navLinks = document.querySelectorAll(".navlist a");

// Cache sections once on load
let cachedSections = null;
const getAllSections = () => {
  if (cachedSections) return cachedSections;

  const sections = document.querySelectorAll("section");
  const servicesDiv = document.querySelector("#services");
  const allSections = Array.from(sections);

  // Insert services div in the correct order (after skills section)
  if (servicesDiv) {
    const skillsIndex = Array.from(sections).findIndex(
      (sec) => sec.id === "skills"
    );
    if (skillsIndex !== -1) {
      allSections.splice(skillsIndex + 1, 0, servicesDiv);
    } else {
      allSections.push(servicesDiv);
    }
  }

  cachedSections = allSections;
  return cachedSections;
};

// Cache header height
let cachedHeaderHeight = header ? header.offsetHeight : 0;

function activeMenu() {
  const allSections = getAllSections();
  const scrollPos = window.scrollY;
  const viewportHeight = window.innerHeight;

  let currentActive = null;
  let minDistance = Infinity;

  // Check each section to find which one is currently in view
  allSections.forEach((sec) => {
    const sectionId = sec.id;
    if (!sectionId) return; // Skip sections without IDs

    const sectionTop = sec.offsetTop;
    const sectionBottom = sectionTop + sec.offsetHeight;
    const sectionMiddle = sectionTop + sec.offsetHeight / 2;

    // Check if section is in viewport (considering header offset)
    const viewportTop = scrollPos + cachedHeaderHeight + 100;
    const viewportBottom = scrollPos + viewportHeight;

    // Calculate distance from viewport center to section center
    const viewportCenter = scrollPos + viewportHeight / 2;
    const distance = Math.abs(sectionMiddle - viewportCenter);

    // If section is in viewport
    if (viewportTop <= sectionBottom && viewportBottom >= sectionTop) {
      if (distance < minDistance) {
        minDistance = distance;
        currentActive = sectionId;
      }
    }
  });

  // If at the very top, activate home
  if (scrollPos < 200) {
    currentActive = "home";
  }

  // If scrolled to bottom, activate last section
  if (
    scrollPos + viewportHeight >= document.documentElement.scrollHeight - 50 &&
    allSections.length > 0
  ) {
    const lastSection = allSections[allSections.length - 1];
    if (lastSection.id) {
      currentActive = lastSection.id;
    }
  }

  // Update active class on menu links
  menuLi.forEach((link) => {
    link.classList.remove("active");
    const href = link.getAttribute("href");
    if (href && currentActive && href === `#${currentActive}`) {
      link.classList.add("active");
    }
  });
}

// Consolidated scroll handler for better performance
let scrollTicking = false;
let lastScrollY = 0;

function handleScroll() {
  if (!scrollTicking) {
    window.requestAnimationFrame(() => {
      const currentScrollY = window.scrollY;
      const scrollDelta = Math.abs(currentScrollY - lastScrollY);

      // Active menu
      activeMenu();

      // Scroll progress bar
      if (scrollProgress) {
        const windowHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        const scrolled = (currentScrollY / windowHeight) * 100;
        scrollProgress.style.width = Math.min(scrolled, 100) + "%";
      }

      // Sticky navbar
      if (header) {
        header.classList.toggle("Sticky", currentScrollY > 50);
      }

      // Scroll to top button
      if (scrollToTopBtn) {
        if (currentScrollY > 300) {
          scrollToTopBtn.classList.add("show");
        } else {
          scrollToTopBtn.classList.remove("show");
        }
      }

      // Close mobile menu on significant scroll
      if (
        scrollDelta > 50 &&
        navlist &&
        navlist.classList.contains("open") &&
        window.innerWidth <= 768
      ) {
        toggleMenu();
      }

      lastScrollY = currentScrollY;
      scrollTicking = false;
    });
    scrollTicking = true;
  }
}

// Single scroll event listener
window.addEventListener("scroll", handleScroll, { passive: true });

// Initialize on load
if (header) {
  cachedHeaderHeight = header.offsetHeight;
}
activeMenu();
if (scrollProgress) {
  const windowHeight =
    document.documentElement.scrollHeight - window.innerHeight;
  const scrolled = (window.scrollY / windowHeight) * 100;
  scrollProgress.style.width = Math.min(scrolled, 100) + "%";
}

// Scroll to Top Button click handler
if (scrollToTopBtn) {
  scrollToTopBtn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });

  // Initialize button visibility
  if (window.scrollY > 300) {
    scrollToTopBtn.classList.add("show");
  }
}

//// toggle icon navbar///////////////
// Menu elements already declared above for scroll handler access

// Create overlay for mobile menu
const overlay = document.createElement("div");
overlay.className = "menu-overlay";
overlay.style.cssText = `
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(5px);
  z-index: 999;
  opacity: 0;
  visibility: hidden;
  transition: all 0.3s ease;
`;
document.body.appendChild(overlay);

function toggleMenu() {
  navlist.classList.toggle("open");
  menuIcon.classList.toggle("bx-x");

  if (navlist.classList.contains("open")) {
    overlay.style.opacity = "1";
    overlay.style.visibility = "visible";
    document.body.style.overflow = "hidden";
  } else {
    overlay.style.opacity = "0";
    overlay.style.visibility = "hidden";
    document.body.style.overflow = "";
  }
}

menuIcon.addEventListener("click", toggleMenu);

// Close menu when clicking overlay
overlay.addEventListener("click", () => {
  if (navlist.classList.contains("open")) {
    toggleMenu();
  }
});

// Smooth scroll function for all navigation
function smoothScrollTo(targetId) {
  const target = document.querySelector(targetId);
  if (target) {
    const headerHeight = document.querySelector("header").offsetHeight;
    const targetPosition =
      target.getBoundingClientRect().top +
      window.pageYOffset -
      headerHeight -
      20;
    window.scrollTo({
      top: targetPosition,
      behavior: "smooth",
    });

    // Update active menu after a short delay to allow scroll to complete
    setTimeout(() => {
      activeMenu();
    }, 300);
  }
}

// Close menu when clicking a nav link (mobile)
navLinks.forEach((link) => {
  link.addEventListener("click", (e) => {
    if (window.innerWidth <= 768 && navlist.classList.contains("open")) {
      toggleMenu();
    }

    // Smooth scroll to section
    const href = link.getAttribute("href");
    if (href.startsWith("#")) {
      e.preventDefault(); // Prevent default anchor behavior
      smoothScrollTo(href);
    }
  });
});

// Handle all anchor links with smooth scroll (for desktop and other links)
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const href = this.getAttribute("href");
    if (href !== "#" && href.length > 1) {
      e.preventDefault();
      smoothScrollTo(href);
    }
  });
});

// Close menu on scroll (mobile) - integrated into main scroll handler
// Note: This is handled in the consolidated scroll handler below

//// Parallax////////

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show-items");
    } else {
      entry.target.classList.remove("show-items");
    }
  });
});

const scrollScale = document.querySelectorAll(".scroll-scale");
scrollScale.forEach((el) => observer.observe(el));

const scrollBottom = document.querySelectorAll(".scroll-Bottom");
scrollBottom.forEach((el) => observer.observe(el));

const scrollTop = document.querySelectorAll(".scroll-Top");
scrollTop.forEach((el) => observer.observe(el));

// Enhanced scroll animations with stagger effect - optimized
let animatedElements = null;
const animateOnScroll = () => {
  if (!animatedElements) {
    animatedElements = Array.from(
      document.querySelectorAll(".port-box, .icon-box, .skill-bar")
    );
  }

  animatedElements.forEach((el, index) => {
    if (el.style.opacity === "1") return; // Skip already animated elements

    const elementTop = el.getBoundingClientRect().top;
    const elementVisible = 150;

    if (elementTop < window.innerHeight - elementVisible) {
      requestAnimationFrame(() => {
        el.style.opacity = "1";
        el.style.transform = "translateY(0) scale(1)";
      });
    }
  });
};

// Use IntersectionObserver for better performance
const animationObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting && entry.target.style.opacity !== "1") {
        setTimeout(() => {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0) scale(1)";
        }, index * 50);
        animationObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);

// Observe elements
document.querySelectorAll(".port-box, .icon-box, .skill-bar").forEach((el) => {
  animationObserver.observe(el);
});

animateOnScroll();

// Add ripple effect to buttons
document.querySelectorAll(".btn").forEach((button) => {
  button.addEventListener("click", function (e) {
    const ripple = document.createElement("span");
    const rect = this.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;

    ripple.style.width = ripple.style.height = size + "px";
    ripple.style.left = x + "px";
    ripple.style.top = y + "px";
    ripple.classList.add("ripple");

    this.appendChild(ripple);

    setTimeout(() => {
      ripple.remove();
    }, 600);
  });
});

// Smooth reveal for sections - optimized with IntersectionObserver
const sections = document.querySelectorAll("section");
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
        sectionObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1 }
);

sections.forEach((section) => {
  sectionObserver.observe(section);
});

// Initialize visible sections
sections.forEach((section) => {
  if (section.getBoundingClientRect().top < window.innerHeight - 100) {
    section.style.opacity = "1";
    section.style.transform = "translateY(0)";
  }
});

// Add cursor follower effect (optimized for performance)
const cursorFollower = document.createElement("div");
cursorFollower.className = "cursor-follower";
document.body.appendChild(cursorFollower);

let mouseX = 0;
let mouseY = 0;
let followerX = 0;
let followerY = 0;
let isAnimating = false;
let rafId = null;

// Throttled mousemove handler
document.addEventListener(
  "mousemove",
  (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    // Only start animation if not already running
    if (!isAnimating) {
      isAnimating = true;
      animateCursor();
    }
  },
  { passive: true }
);

// Smooth cursor follower using requestAnimationFrame for better performance
function animateCursor() {
  // Easing factor for smooth following (lower = smoother but slower, higher = snappier)
  const ease = 0.15;
  const diffX = Math.abs(mouseX - followerX);
  const diffY = Math.abs(mouseY - followerY);

  // Only animate if there's significant movement (performance optimization)
  if (diffX > 0.5 || diffY > 0.5) {
    followerX += (mouseX - followerX) * ease;
    followerY += (mouseY - followerY) * ease;

    cursorFollower.style.transform = `translate(${followerX}px, ${followerY}px) translate(-50%, -50%)`;

    rafId = requestAnimationFrame(animateCursor);
  } else {
    // Stop animation when cursor is stationary
    isAnimating = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }
}

// Add hover effect on interactive elements
document.addEventListener(
  "mouseenter",
  (e) => {
    if (e.target.matches("a, button, .btn, .port-box, .icon-box")) {
      cursorFollower.style.width = "30px";
      cursorFollower.style.height = "30px";
    }
  },
  true
);

document.addEventListener(
  "mouseleave",
  (e) => {
    if (e.target.matches("a, button, .btn, .port-box, .icon-box")) {
      cursorFollower.style.width = "20px";
      cursorFollower.style.height = "20px";
    }
  },
  true
);

// Add typing animation to name (optimized)
const typeWriter = (element, text, speed = 100) => {
  let i = 0;
  element.innerHTML = "";
  const timer = setInterval(() => {
    if (i < text.length) {
      element.textContent = text.substring(0, i + 1); // Use textContent instead of innerHTML
      i++;
    } else {
      clearInterval(timer);
    }
  }, speed);
};

// Apply typing effect on load (only if element exists)
window.addEventListener(
  "load",
  () => {
    const nameElement = document.querySelector(".home-content h1");
    if (nameElement && nameElement.textContent.trim()) {
      const originalText = nameElement.textContent.trim();
      // Only apply typing effect if element has text
      if (originalText) {
        typeWriter(nameElement, originalText, 80);
      }
    }

    // Set current year in footer
    const yearElement = document.getElementById("current-year");
    if (yearElement) {
      yearElement.textContent = new Date().getFullYear();
    }
  },
  { once: true }
);

// Professional form validation
const contactForm = document.getElementById("contact-form");
if (contactForm) {
  const formFields = {
    name: {
      element: document.getElementById("name"),
      validate: (value) => {
        if (!value || value.trim().length < 2) {
          return "Name must be at least 2 characters long";
        }
        if (value.length > 50) {
          return "Name must be less than 50 characters";
        }
        return null;
      },
    },
    email: {
      element: document.getElementById("email"),
      validate: (value) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value) {
          return "Email is required";
        }
        if (!emailRegex.test(value)) {
          return "Please enter a valid email address";
        }
        return null;
      },
    },
    subject: {
      element: document.getElementById("subject"),
      validate: (value) => {
        if (!value || value.trim().length < 3) {
          return "Subject must be at least 3 characters long";
        }
        if (value.length > 100) {
          return "Subject must be less than 100 characters";
        }
        return null;
      },
    },
    message: {
      element: document.getElementById("message"),
      validate: (value) => {
        if (!value || value.trim().length < 10) {
          return "Message must be at least 10 characters long";
        }
        if (value.length > 1000) {
          return "Message must be less than 1000 characters";
        }
        return null;
      },
    },
  };

  // Show error message
  function showError(fieldName, message) {
    const field = formFields[fieldName];
    if (!field) return;

    const errorElement =
      field.element.parentElement.querySelector(".error-message");
    if (errorElement) {
      errorElement.textContent = message;
      errorElement.classList.add("show");
      field.element.setAttribute("aria-invalid", "true");
    }
  }

  // Clear error message
  function clearError(fieldName) {
    const field = formFields[fieldName];
    if (!field) return;

    const errorElement =
      field.element.parentElement.querySelector(".error-message");
    if (errorElement) {
      errorElement.textContent = "";
      errorElement.classList.remove("show");
      field.element.removeAttribute("aria-invalid");
    }
  }

  // Validate single field
  function validateField(fieldName) {
    const field = formFields[fieldName];
    if (!field) return true;

    const value = field.element.value.trim();
    const error = field.validate(value);

    if (error) {
      showError(fieldName, error);
      return false;
    } else {
      clearError(fieldName);
      return true;
    }
  }

  // Real-time validation on input
  Object.keys(formFields).forEach((fieldName) => {
    const field = formFields[fieldName];
    if (field.element) {
      field.element.addEventListener("blur", () => {
        validateField(fieldName);
      });

      field.element.addEventListener("input", () => {
        if (field.element.getAttribute("aria-invalid") === "true") {
          validateField(fieldName);
        }
      });
    }
  });

  // Form submission
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();

    let isValid = true;
    Object.keys(formFields).forEach((fieldName) => {
      if (!validateField(fieldName)) {
        isValid = false;
      }
    });

    if (isValid) {
      // Show success message
      const successElement = contactForm.querySelector(".form-success");
      if (successElement) {
        successElement.textContent =
          "✓ Thank you! Your message has been sent successfully. I'll get back to you soon.";
        successElement.classList.add("show");

        // Reset form after 5 seconds
        setTimeout(() => {
          contactForm.reset();
          successElement.classList.remove("show");
          Object.keys(formFields).forEach((fieldName) => {
            clearError(fieldName);
          });
        }, 5000);
      }

      // Here you would normally send the form data to a server
      // For now, we'll just log it
      const formData = new FormData(contactForm);
      console.log("Form submitted:", Object.fromEntries(formData));
    } else {
      // Focus on first invalid field
      const firstInvalidField = Object.keys(formFields).find((fieldName) => {
        return (
          formFields[fieldName].element.getAttribute("aria-invalid") === "true"
        );
      });

      if (firstInvalidField) {
        formFields[firstInvalidField].element.focus();
      }
    }
  });
}

// Theme Toggle Functionality
const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const html = document.documentElement;

// Get saved theme or default to dark
const currentTheme = localStorage.getItem("theme") || "dark";
html.setAttribute("data-theme", currentTheme);
updateThemeIcon(currentTheme);

function updateThemeIcon(theme) {
  if (themeIcon) {
    if (theme === "light") {
      themeIcon.classList.remove("bx-sun");
      themeIcon.classList.add("bx-moon");
    } else {
      themeIcon.classList.remove("bx-moon");
      themeIcon.classList.add("bx-sun");
    }
  }
}

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const currentTheme = html.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";

    html.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
    updateThemeIcon(newTheme);

    // Add transition class for smooth theme change
    html.classList.add("theme-transitioning");
    setTimeout(() => {
      html.classList.remove("theme-transitioning");
    }, 300);
  });
}
// Parallax effect for 3D background shapes
window.addEventListener(
  "scroll",
  () => {
    const scrolled = window.pageYOffset;
    const shapes = document.querySelectorAll(".floating-shape");

    shapes.forEach((shape, index) => {
      const speed = (index + 1) * 0.3;
      shape.style.transform = `translateY(${scrolled * speed}px) rotate(${
        scrolled * 0.1
      }deg)`;
    });
  },
  { passive: true }
);

// Custom Cursor - Circle that follows mouse
const customCursor = document.createElement("div");
customCursor.className = "custom-cursor";
document.body.appendChild(customCursor);

let cursorX = 0;
let cursorY = 0;
let currentX = 0;
let currentY = 0;
let isAnimatingCursor = false;

// Update cursor position on mouse move
document.addEventListener(
  "mousemove",
  (e) => {
    cursorX = e.clientX;
    cursorY = e.clientY;

    // Show cursor when mouse moves
    if (!customCursor.classList.contains("active")) {
      customCursor.classList.add("active");
    }

    // Start animation if not already running
    if (!isAnimatingCursor) {
      isAnimatingCursor = true;
      animateCursor();
    }
  },
  { passive: true }
);

// Smooth cursor animation using requestAnimationFrame
function animateCursor() {
  // Easing factor for smooth movement
  const ease = 0.15;
  const diffX = cursorX - currentX;
  const diffY = cursorY - currentY;

  // Continue animating if there's movement
  if (Math.abs(diffX) > 0.1 || Math.abs(diffY) > 0.1) {
    currentX += diffX * ease;
    currentY += diffY * ease;

    customCursor.style.left = `${currentX}px`;
    customCursor.style.top = `${currentY}px`;

    requestAnimationFrame(animateCursor);
  } else {
    isAnimatingCursor = false;
  }
}

// Hide cursor when mouse leaves the window
document.addEventListener("mouseleave", () => {
  customCursor.classList.remove("active");
});

// Show cursor when mouse enters the window
document.addEventListener("mouseenter", () => {
  customCursor.classList.add("active");
});

// Add hover effect on interactive elements
const interactiveElements = document.querySelectorAll(
  "a, button, .btn, .port-box, .icon-box, .navlist a, input, textarea"
);

interactiveElements.forEach((element) => {
  element.addEventListener("mouseenter", () => {
    customCursor.classList.add("hover");
  });

  element.addEventListener("mouseleave", () => {
    customCursor.classList.remove("hover");
  });
});

// Hide cursor on mobile devices
if (window.innerWidth <= 768) {
  customCursor.style.display = "none";
}

window.addEventListener("resize", () => {
  if (window.innerWidth <= 768) {
    customCursor.style.display = "none";
  } else {
    customCursor.style.display = "";
  }
});
