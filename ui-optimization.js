// UI 优化交互系统
// 提供现代化的交互动画和效果

class UIOptimization {
  constructor() {
    this.init();
  }

  init() {
    this.initializeAnimations();
    this.initializeInteractions();
    this.initializeEffects();
    this.initializeResponsive();
    console.log('✅ UI优化系统已初始化');
  }

  // 初始化动画系统
  initializeAnimations() {
    this.setupScrollAnimations();
    this.setupHoverEffects();
    this.setupLoadingAnimations();
    this.setupCardAnimations();
  }

  // 初始化交互系统
  initializeInteractions() {
    this.setupButtonEffects();
    this.setupFormEnhancements();
    this.setupTableInteractions();
    this.setupModalEffects();
  }

  // 初始化特效系统
  initializeEffects() {
    this.setupGlowEffects();
    this.setupGradientAnimations();
    this.setupParticleEffects();
    this.setupThemeTransitions();
    this.setupAdvancedAnimations();
    this.setupMicroInteractions();
  }

  // 高级动画系统
  setupAdvancedAnimations() {
    this.setupParallaxEffects();
    this.setupMorphingAnimations();
    this.setupPhysicsAnimations();
    this.setup3DEffects();
  }

  // 微交互系统
  setupMicroInteractions() {
    this.setupHoverMicroInteractions();
    this.setupClickMicroInteractions();
    this.setupScrollMicroInteractions();
    this.setupFocusMicroInteractions();
  }

  // 初始化响应式系统
  initializeResponsive() {
    this.setupMobileMenu();
    this.setupResponsiveTables();
    this.setupTouchEnhancements();
    this.setupViewportOptimizations();
    this.setupMobileNavigation();
    this.normalizeAnchors();
  }

  // 滚动动画
  setupScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          this.animateElement(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    // 观察所有卡片和元素
    document.querySelectorAll('.card, .table, .section').forEach(el => {
      el.classList.add('scroll-animate');
      observer.observe(el);
    });
  }

  // 元素动画
  animateElement(element) {
    const animation = element.dataset.animation || 'fadeInUp';
    const duration = element.dataset.duration || '0.6s';
    const delay = element.dataset.delay || '0s';

    element.style.animation = `${animation} ${duration} ease-out ${delay} both`;
  }

  // 悬停效果
  setupHoverEffects() {
    document.querySelectorAll('.card, .btn, .table tbody tr').forEach(element => {
      element.addEventListener('mouseenter', (e) => {
        this.createHoverRipple(e);
      });

      element.addEventListener('mouseleave', (e) => {
        this.removeHoverRipple(e);
      });
    });
  }

  // 创建悬停涟漪效果
  createHoverRipple(event) {
    const element = event.currentTarget;
    const rect = element.getBoundingClientRect();
    const ripple = document.createElement('div');
    
    ripple.className = 'hover-ripple';
    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      background: rgba(99, 102, 241, 0.1);
      transform: scale(0);
      animation: ripple 0.6s linear;
      pointer-events: none;
      z-index: 1;
    `;

    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (event.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (event.clientY - rect.top - size / 2) + 'px';

    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
  }

  // 移除悬停涟漪效果（兼容处理）
  removeHoverRipple(event) {
    // 涟漪效果会自动移除，这里提供空实现以避免错误
    // 如果需要可以添加额外的清理逻辑
  }

  // 按钮效果
  setupButtonEffects() {
    document.querySelectorAll('.btn').forEach(button => {
      button.addEventListener('click', (e) => {
        this.createButtonRipple(e);
        this.animateButtonClick(button);
      });
    });
  }

  // 创建按钮涟漪
  createButtonRipple(event) {
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement('span');
    
    ripple.className = 'btn-ripple';
    ripple.style.cssText = `
      position: absolute;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.3);
      transform: scale(0);
      animation: btnRipple 0.6s linear;
      pointer-events: none;
    `;

    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (event.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (event.clientY - rect.top - size / 2) + 'px';

    button.style.position = 'relative';
    button.style.overflow = 'hidden';
    button.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
  }

  // 按钮点击动画
  animateButtonClick(button) {
    button.style.transform = 'scale(0.95)';
    setTimeout(() => {
      button.style.transform = '';
    }, 150);
  }

  // 表单增强
  setupFormEnhancements() {
    document.querySelectorAll('.form-control').forEach(input => {
      // 聚焦效果
      input.addEventListener('focus', () => {
        input.parentElement?.classList.add('form-focused');
      });

      input.addEventListener('blur', () => {
        input.parentElement?.classList.remove('form-focused');
      });

      // 输入动画
      input.addEventListener('input', () => {
        if (input.value) {
          input.classList.add('has-value');
        } else {
          input.classList.remove('has-value');
        }
      });
    });
  }

  // 表格交互
  setupTableInteractions() {
    document.querySelectorAll('.table tbody tr').forEach(row => {
      row.addEventListener('click', () => {
        // 移除其他行的选中状态
        row.parentElement?.querySelectorAll('tr').forEach(r => {
          r.classList.remove('table-row-selected');
        });
        
        // 添加选中状态
        row.classList.add('table-row-selected');
      });
    });
  }

  // 发光效果
  setupGlowEffects() {
    document.querySelectorAll('.glow-effect').forEach(element => {
      element.addEventListener('mouseenter', () => {
        element.classList.add('glow-active');
      });

      element.addEventListener('mouseleave', () => {
        element.classList.remove('glow-active');
      });
    });
  }

  // 粒子效果
  setupParticleEffects() {
    const particleContainer = document.createElement('div');
    particleContainer.className = 'particle-container';
    particleContainer.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 9999;
      overflow: hidden;
    `;
    document.body.appendChild(particleContainer);

    // 鼠标移动时创建粒子
    document.addEventListener('mousemove', (e) => {
      if (Math.random() > 0.95) { // 降低频率
        this.createParticle(e.clientX, e.clientY, particleContainer);
      }
    });
  }

  // 创建粒子
  createParticle(x, y, container) {
    const particle = document.createElement('div');
    particle.style.cssText = `
      position: absolute;
      width: 4px;
      height: 4px;
      background: rgba(99, 102, 241, 0.6);
      border-radius: 50%;
      left: ${x}px;
      top: ${y}px;
      pointer-events: none;
      animation: particleFloat 1s ease-out forwards;
    `;

    container.appendChild(particle);

    setTimeout(() => {
      particle.remove();
    }, 1000);
  }

  // 移动端菜单
  setupMobileMenu() {
    const mobileMenuToggle = document.createElement('button');
    mobileMenuToggle.className = 'mobile-menu-toggle';
    mobileMenuToggle.innerHTML = '☰';
    mobileMenuToggle.style.cssText = `
      display: none;
      background: var(--color-primary);
      color: white;
      border: none;
      border-radius: 8px;
      padding: 8px 12px;
      font-size: 18px;
      cursor: pointer;
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 1001;
      transition: all 0.3s ease;
    `;

    document.body.appendChild(mobileMenuToggle);

    // 响应式显示
    const checkMobile = () => {
      if (window.innerWidth <= 768) {
        mobileMenuToggle.style.display = 'block';
      } else {
        mobileMenuToggle.style.display = 'none';
      }
    };

    window.addEventListener('resize', checkMobile);
    checkMobile();

    // 菜单切换
    mobileMenuToggle.addEventListener('click', () => {
      document.querySelector('.topbar nav')?.classList.toggle('mobile-menu-open');
    });
  }

  // 触摸增强
  setupTouchEnhancements() {
    if ('ontouchstart' in window) {
      document.querySelectorAll('.btn, .card').forEach(element => {
        element.addEventListener('touchstart', () => {
          element.classList.add('touch-active');
        });

        element.addEventListener('touchend', () => {
          setTimeout(() => {
            element.classList.remove('touch-active');
          }, 100);
        });
      });
    }
  }

  // 视口优化
  setupViewportOptimizations() {
    // 防止双击缩放
    let lastTouchEnd = 0;
    document.addEventListener('touchend', (event) => {
      const now = (new Date()).getTime();
      if (now - lastTouchEnd <= 300) {
        event.preventDefault();
      }
      lastTouchEnd = now;
    }, false);

    // 优化滚动性能
    document.addEventListener('touchmove', (event) => {
      if (event.target.closest('.table')) {
        event.stopPropagation();
      }
    }, { passive: true });
  }

  // 加载动画
  setupLoadingAnimations() {
    document.querySelectorAll('.loading').forEach(loader => {
      loader.innerHTML = `
        <div class="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      `;
    });
  }

  // 卡片动画
  setupCardAnimations() {
    document.querySelectorAll('.card').forEach(card => {
      card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-4px) scale(1.02)';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0) scale(1)';
      });
    });
  }

  // 模态框效果
  setupModalEffects() {
    document.querySelectorAll('[data-modal]').forEach(trigger => {
      trigger.addEventListener('click', () => {
        const modalId = trigger.dataset.modal;
        const modal = document.getElementById(modalId);
        
        if (modal) {
          modal.classList.add('modal-show');
          this.animateModalIn(modal);
        }
      });
    });
  }

  // 模态框进入动画
  animateModalIn(modal) {
    modal.style.opacity = '0';
    modal.style.transform = 'scale(0.9)';
    
    setTimeout(() => {
      modal.style.transition = 'all 0.3s ease-out';
      modal.style.opacity = '1';
      modal.style.transform = 'scale(1)';
    }, 10);
  }

  // 渐变动画
  setupGradientAnimations() {
    document.querySelectorAll('.gradient-text').forEach(element => {
      element.addEventListener('mouseenter', () => {
        element.style.backgroundSize = '200% auto';
        element.style.animation = 'gradientShift 2s ease infinite';
      });

      element.addEventListener('mouseleave', () => {
        element.style.animation = 'none';
        element.style.backgroundSize = '100% auto';
      });
    });
  }

  // 主题过渡
  setupThemeTransitions() {
    const themeToggle = document.getElementById('global-theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        document.body.style.transition = 'all 0.3s ease';
        setTimeout(() => {
          document.body.style.transition = '';
        }, 300);
      });
    }
  }

  // 响应式表格
  setupResponsiveTables() {
    document.querySelectorAll('.table').forEach(table => {
      const wrapper = document.createElement('div');
      wrapper.className = 'table-responsive-wrapper';
      wrapper.style.cssText = `
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        border-radius: var(--border-radius-lg);
        box-shadow: var(--shadow-sm);
      `;
      
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    });
  }

  // 高级动画系统
  setupParallaxEffects() {
    const parallaxElements = document.querySelectorAll('[data-parallax]');
    
    if (parallaxElements.length > 0) {
      window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        
        parallaxElements.forEach(element => {
          const speed = parseFloat(element.dataset.parallax) || 0.5;
          const yPos = -(scrolled * speed);
          element.style.transform = `translateY(${yPos}px)`;
        });
      });
    }
  }

  // 形态变换动画
  setupMorphingAnimations() {
    document.querySelectorAll('[data-morph]').forEach(element => {
      element.addEventListener('mouseenter', () => {
        element.style.borderRadius = '50%';
        element.style.transform = 'rotate(360deg) scale(1.1)';
        element.style.transition = 'all 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
      });

      element.addEventListener('mouseleave', () => {
        element.style.borderRadius = '';
        element.style.transform = '';
      });
    });
  }

  // 物理动画
  setupPhysicsAnimations() {
    document.querySelectorAll('[data-bounce]').forEach(element => {
      element.addEventListener('click', () => {
        element.style.animation = 'none';
        element.style.transform = 'scale(0.8) translateY(10px)';
        
        setTimeout(() => {
          element.style.transition = 'all 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
          element.style.transform = 'scale(1) translateY(0)';
        }, 50);
        
        setTimeout(() => {
          element.style.transition = '';
        }, 450);
      });
    });
  }

  // 3D效果
  setup3DEffects() {
    document.querySelectorAll('[data-3d]').forEach(element => {
      element.addEventListener('mousemove', (e) => {
        const rect = element.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        
        const rotateX = (y - centerY) / centerY * 10;
        const rotateY = (centerX - x) / centerX * 10;
        
        element.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`;
      });

      element.addEventListener('mouseleave', () => {
        element.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
      });
    });
  }

  // 悬停微交互
  setupHoverMicroInteractions() {
    document.querySelectorAll('[data-hover-icon]').forEach(element => {
      const originalText = element.textContent;
      const hoverIcon = element.dataset.hoverIcon;
      
      element.addEventListener('mouseenter', () => {
        element.style.transform = 'translateX(5px)';
        element.innerHTML = `<span style="margin-right: 8px;">${hoverIcon}</span>${originalText}`;
      });

      element.addEventListener('mouseleave', () => {
        element.style.transform = '';
        element.textContent = originalText;
      });
    });
  }

  // 点击微交互
  setupClickMicroInteractions() {
    document.querySelectorAll('[data-click-feedback]').forEach(element => {
      element.addEventListener('click', (e) => {
        const feedback = document.createElement('div');
        feedback.style.cssText = `
          position: absolute;
          width: 20px;
          height: 20px;
          background: var(--color-primary);
          border-radius: 50%;
          pointer-events: none;
          animation: clickFeedback 0.6s ease-out;
          left: ${e.offsetX - 10}px;
          top: ${e.offsetY - 10}px;
        `;
        
        element.style.position = 'relative';
        element.appendChild(feedback);
        
        setTimeout(() => feedback.remove(), 600);
      });
    });
  }

  // 滚动微交互
  setupScrollMicroInteractions() {
    let ticking = false;
    
    const updateScrollEffects = () => {
      document.querySelectorAll('[data-scroll-scale]').forEach(element => {
        const rect = element.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        
        if (rect.top < windowHeight && rect.bottom > 0) {
          const progress = Math.max(0, Math.min(1, (windowHeight - rect.top) / windowHeight));
          const scale = 0.8 + (0.4 * progress);
          element.style.transform = `scale(${scale})`;
          element.style.opacity = progress;
        }
      });
      
      ticking = false;
    };
    
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(updateScrollEffects);
        ticking = true;
      }
    });
  }

  // 焦点微交互
  setupFocusMicroInteractions() {
    document.querySelectorAll('input, textarea, select').forEach(input => {
      input.addEventListener('focus', () => {
        input.style.transform = 'scale(1.02)';
        input.style.boxShadow = '0 0 0 3px rgba(99, 102, 241, 0.1)';
      });

      input.addEventListener('blur', () => {
        input.style.transform = '';
        input.style.boxShadow = '';
      });
    });
  }

  // 增强的辉光效果
  setupGlowEffects() {
    document.querySelectorAll('[data-glow]').forEach(element => {
      element.addEventListener('mouseenter', () => {
        const glowColor = element.dataset.glow || 'rgba(99, 102, 241, 0.5)';
        element.style.boxShadow = `0 0 20px ${glowColor}, 0 0 40px ${glowColor}`;
        element.style.transform = 'translateY(-2px)';
      });

      element.addEventListener('mouseleave', () => {
        element.style.boxShadow = '';
        element.style.transform = '';
      });
    });
  }

  // 粒子效果增强
  setupParticleEffects() {
    document.querySelectorAll('[data-particles]').forEach(element => {
      element.addEventListener('click', (e) => {
        this.createEnhancedParticles(e, element);
      });
    });
  }

  // 创建增强粒子效果
  createEnhancedParticles(event, element) {
    const rect = element.getBoundingClientRect();
    const particleCount = parseInt(element.dataset.particles) || 12;
    
    for (let i = 0; i < particleCount; i++) {
      const particle = document.createElement('div');
      const angle = (i / particleCount) * Math.PI * 2;
      const velocity = 50 + Math.random() * 50;
      const size = 4 + Math.random() * 4;
      
      particle.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        background: linear-gradient(45deg, var(--color-primary), var(--color-secondary));
        border-radius: 50%;
        pointer-events: none;
        z-index: 1000;
        left: ${event.clientX - rect.left}px;
        top: ${event.clientY - rect.top}px;
      `;
      
      element.style.position = 'relative';
      element.appendChild(particle);
      
      const animation = particle.animate([
        {
          transform: 'translate(0, 0) scale(1)',
          opacity: 1
        },
        {
          transform: `translate(${Math.cos(angle) * velocity}px, ${Math.sin(angle) * velocity}px) scale(0)`,
          opacity: 0
        }
      ], {
        duration: 800,
        easing: 'cubic-bezier(0, 0.5, 0.5, 1)'
      });
      
      animation.onfinish = () => particle.remove();
    }
  }

  // 移动端导航
  setupMobileNavigation() {
    // 创建底部导航
    const mobileNav = document.createElement('nav');
    mobileNav.className = 'mobile-nav-bottom';
    mobileNav.innerHTML = `
      <a href="index.html" class="mobile-nav-item" data-page="home">
        <svg class="mobile-nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
        </svg>
        <span>首页</span>
      </a>
      <a href="market.html" class="mobile-nav-item" data-page="market">
        <svg class="mobile-nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
        </svg>
        <span>行情</span>
      </a>
      <a href="signals.html" class="mobile-nav-item" data-page="signals">
        <svg class="mobile-nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
        </svg>
        <span>信号</span>
      </a>
      <a href="assets.html" class="mobile-nav-item" data-page="assets">
        <svg class="mobile-nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>
        <span>资产</span>
      </a>
      <a href="profile.html" class="mobile-nav-item" data-page="profile">
        <svg class="mobile-nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
        </svg>
        <span>我的</span>
      </a>
    `;

    document.body.appendChild(mobileNav);

    // 激活当前页面
    const currentPath = window.location.pathname === '/' ? '/index.html' : window.location.pathname;
    const navItems = mobileNav.querySelectorAll('.mobile-nav-item');
    
    navItems.forEach(item => {
      const href = item.getAttribute('href');
      const hrefPath = new URL(href, window.location.origin).pathname;
      const normalizedHref = hrefPath === '/' ? '/index.html' : hrefPath;
      if (currentPath === normalizedHref) item.classList.add('active');
    });

    // 添加触摸反馈
    navItems.forEach(item => {
      item.addEventListener('touchstart', () => {
        item.style.transform = 'scale(0.95)';
      });

      item.addEventListener('touchend', () => {
        setTimeout(() => {
          item.style.transform = '';
        }, 100);
      });
    });
  }

  // 统一修复首页链接，避免 /index.html 与 / 不一致导致的跳转问题
  normalizeAnchors(){
    try{
      document.querySelectorAll('a').forEach(a=>{
        const h=a.getAttribute('href')||'';
        if (/(^|\/)index\.html$/.test(h)) a.setAttribute('href','/');
      });
    }catch(_){ }
  }
}

// CSS 动画定义
const animationsCSS = `
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes fadeInLeft {
    from {
      opacity: 0;
      transform: translateX(-30px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes fadeInRight {
    from {
      opacity: 0;
      transform: translateX(30px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes scaleIn {
    from {
      opacity: 0;
      transform: scale(0.8);
    }
    to {
      opacity: 1;
      transform: scale(1);
    }
  }

  @keyframes ripple {
    to {
      transform: scale(4);
      opacity: 0;
    }
  }

  @keyframes btnRipple {
    to {
      transform: scale(2);
      opacity: 0;
    }
  }

  @keyframes particleFloat {
    0% {
      transform: translateY(0) scale(1);
      opacity: 0.6;
    }
    100% {
      transform: translateY(-20px) scale(0);
      opacity: 0;
    }
  }

  @keyframes gradientShift {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }

  @keyframes clickFeedback {
    0% {
      transform: scale(0);
      opacity: 1;
    }
    50% {
      transform: scale(1.5);
      opacity: 0.8;
    }
    100% {
      transform: scale(2);
      opacity: 0;
    }
  }

  @keyframes pulse {
    0%, 100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.05);
    }
  }

  @keyframes shake {
    0%, 100% {
      transform: translateX(0);
    }
    25% {
      transform: translateX(-5px);
    }
    75% {
      transform: translateX(5px);
    }
  }

  @keyframes bounce {
    0%, 20%, 53%, 80%, 100% {
      transform: translate3d(0, 0, 0);
    }
    40%, 43% {
      transform: translate3d(0, -15px, 0);
    }
    70% {
      transform: translate3d(0, -7px, 0);
    }
    90% {
      transform: translate3d(0, -3px, 0);
    }
  }

  @keyframes glow {
    0%, 100% {
      box-shadow: 0 0 5px rgba(99, 102, 241, 0.5);
    }
    50% {
      box-shadow: 0 0 20px rgba(99, 102, 241, 0.8), 0 0 30px rgba(99, 102, 241, 0.6);
    }
  }

  @keyframes float {
    0%, 100% {
      transform: translateY(0);
    }
    50% {
      transform: translateY(-10px);
    }
  }

  @keyframes rotate {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  .animate-in {
    animation: fadeInUp 0.6s ease-out;
  }

  .animate-in-left {
    animation: fadeInLeft 0.6s ease-out;
  }

  .animate-in-right {
    animation: fadeInRight 0.6s ease-out;
  }

  .animate-in-scale {
    animation: scaleIn 0.4s ease-out;
  }

  .scroll-animate {
    opacity: 0;
    transform: translateY(30px);
    transition: all 0.6s ease-out;
  }

  .scroll-animate.animate-in {
    opacity: 1;
    transform: translateY(0);
  }

  .touch-active {
    transform: scale(0.95);
    transition: transform 0.1s ease;
  }

  .table-row-selected {
    background: rgba(99, 102, 241, 0.1) !important;
    border-left: 3px solid var(--color-primary);
  }

  .glow-active {
    box-shadow: 0 0 20px rgba(99, 102, 241, 0.5);
  }

  .form-focused {
    transform: translateY(-2px);
  }

  .has-value {
    border-color: var(--color-primary) !important;
  }

  .pulse-animation {
    animation: pulse 2s infinite;
  }

  .shake-animation {
    animation: shake 0.5s ease-in-out;
  }

  .bounce-animation {
    animation: bounce 1s ease-in-out;
  }

  .glow-animation {
    animation: glow 2s ease-in-out infinite;
  }

  .float-animation {
    animation: float 3s ease-in-out infinite;
  }

  .rotate-animation {
    animation: rotate 2s linear infinite;
  }

  .stagger-children > * {
    opacity: 0;
    transform: translateY(20px);
    animation: fadeInUp 0.6s ease-out forwards;
  }

  .stagger-children > *:nth-child(1) { animation-delay: 0.1s; }
  .stagger-children > *:nth-child(2) { animation-delay: 0.2s; }
  .stagger-children > *:nth-child(3) { animation-delay: 0.3s; }
  .stagger-children > *:nth-child(4) { animation-delay: 0.4s; }
  .stagger-children > *:nth-child(5) { animation-delay: 0.5s; }

  .hover-lift {
    transition: transform 0.3s ease, box-shadow 0.3s ease;
  }

  .hover-lift:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  }

  .hover-scale {
    transition: transform 0.3s ease;
  }

  .hover-scale:hover {
    transform: scale(1.05);
  }

  .hover-rotate {
    transition: transform 0.3s ease;
  }

  .hover-rotate:hover {
    transform: rotate(5deg);
  }
`;

// 注入CSS
const style = document.createElement('style');
style.textContent = animationsCSS;
document.head.appendChild(style);

// 初始化
new UIOptimization();