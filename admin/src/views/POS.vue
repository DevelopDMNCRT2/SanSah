<template>
  <AdminLayout>
    <div class="flex flex-col lg:flex-row gap-4 h-[calc(100vh-120px)]">

      <!-- ═══ LEFT: Order Panel ═══ -->
      <div class="w-full lg:w-[320px] flex flex-col bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-theme-sm overflow-hidden shrink-0 order-2 lg:order-1">
        <!-- Header -->
        <div class="p-3 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/30">
          <div>
            <h2 class="text-base font-bold text-gray-800 dark:text-white">Venta Actual</h2>
            <p class="text-[11px] text-brand-600 font-medium">
              Orden #{{ currentOrderNum }}
              <span v-if="cotizacionActual" class="ml-1 px-1.5 py-0.5 rounded bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">{{ cotizacionActual.folio }}</span>
            </p>
          </div>
          <div class="flex items-center gap-3">
          <button @click="abrirCotizaciones" class="text-gray-400 hover:text-brand-600 transition-colors" title="Cotizaciones guardadas">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          </button>
          <button @click="abrirEspera" class="relative text-gray-400 hover:text-brand-600 transition-colors" title="Cuentas en espera">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            <span v-if="ventasEnEspera.length" class="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#F28C28] text-white text-[10px] font-bold flex items-center justify-center">{{ ventasEnEspera.length }}</span>
          </button>
          <button @click="clearCart" class="text-gray-400 hover:text-error-500 transition-colors" title="Limpiar orden">
            <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
          </button>
          </div>
        </div>

        <!-- Cart Items -->
        <div class="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
          <div v-if="cart.length === 0" class="flex flex-col items-center justify-center h-full text-gray-400">
            <svg class="h-12 w-12 mb-3 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
            <p class="text-sm">No hay productos en la cuenta</p>
          </div>

          <div v-for="(item, index) in cart" :key="index" class="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-2.5 rounded-xl shadow-sm">
            <div class="flex items-center gap-2">
              <div class="h-10 w-10 shrink-0 rounded-lg overflow-hidden bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700">
                <img v-if="item.producto.imagen_url" :src="item.producto.imagen_url" loading="lazy" decoding="async" alt="" class="h-full w-full object-cover" />
                <div v-else class="h-full w-full flex items-center justify-center text-gray-300">
                  <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                </div>
              </div>
              <div class="flex-1 min-w-0">
                <h4 class="font-medium text-[13px] text-gray-800 dark:text-white truncate">{{ item.producto.nombre }}</h4>
                <p class="text-brand-600 text-[11px] font-bold">{{ formatCurrency(calcItemTotal(item)) }}</p>
              </div>
              <div class="flex items-center gap-1.5 bg-gray-50 dark:bg-gray-900 rounded-lg p-0.5 border border-gray-100 dark:border-gray-800">
                <button @click="updateQty(index, -1)" class="w-5 h-5 rounded text-[11px] bg-white dark:bg-gray-800 shadow-sm text-gray-600 dark:text-gray-300 flex items-center justify-center hover:text-brand-500">-</button>
                <span class="font-bold text-[11px] text-gray-800 dark:text-white w-3 text-center">{{ item.cantidad }}</span>
                <button @click="updateQty(index, 1)" class="w-5 h-5 rounded text-[11px] bg-brand-500 text-white flex items-center justify-center hover:bg-brand-600">+</button>
              </div>
            </div>
            <!-- Selected variables -->
            <div v-if="item.variacionSeleccionada || item.serie" class="mt-1.5 pl-12 flex flex-wrap items-center gap-1">
              <span v-if="item.variacionSeleccionada" class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-brand-50 dark:bg-brand-500/10 text-[10px] font-medium text-brand-700 dark:text-brand-400 ring-1 ring-brand-200 dark:ring-brand-500/20">
                {{ item.variacionSeleccionada.valor }}
              </span>
              <!-- Número de serie de la bicicleta -->
              <label v-if="item.serie" class="inline-flex items-center gap-1 text-[10px] text-gray-500">
                Serie
                <select v-model="item.serie" class="h-6 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-1 text-[10px] font-mono text-gray-800 dark:text-gray-200 focus:outline-none focus:border-brand-500">
                  <option v-for="s in opcionesSerie(item, index)" :key="s" :value="s">{{ s }}</option>
                </select>
              </label>
            </div>
          </div>
        </div>

        <!-- Total and Pay -->
        <div class="p-3 bg-gray-50/80 dark:bg-gray-800/50 border-t border-gray-100 dark:border-gray-800">
          <div class="space-y-1 mb-3">
            <div class="flex justify-between items-center">
              <span class="font-bold text-sm text-gray-800 dark:text-white">Total</span>
              <span class="text-xl font-black text-brand-600 dark:text-brand-400">{{ formatCurrency(subtotal) }}</span>
            </div>
          </div>
          <!-- Botones: Cotizar PDF + Cobrar -->
          <div class="flex gap-2">
            <!-- Botón Cotización PDF -->
            <button
              @click="generateQuote"
              :disabled="cart.length === 0"
              :class="{ 'opacity-40 cursor-not-allowed': cart.length === 0 }"
              class="w-11 h-11 shrink-0 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-brand-600 transition-all flex items-center justify-center shadow-sm"
              title="Guardar cotización y descargar PDF"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
            </button>
            <!-- Cobrar Orden -->
            <button @click="openPaymentModal" class="flex-1 py-3 rounded-xl bg-[#2D5A5A] text-white font-bold text-sm hover:bg-[#244a4a] transition-all shadow-md hover:shadow-lg active:scale-[0.98] flex items-center justify-center gap-2" :disabled="cart.length === 0" :class="{ 'opacity-50 cursor-not-allowed': cart.length === 0 }">
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
              Cobrar Orden
            </button>
          </div>
        </div>
      </div>

      <!-- ═══ RIGHT: Products Panel ═══ -->
      <div class="flex-1 flex flex-col bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-theme-sm overflow-hidden order-1 lg:order-2">
        <div class="p-5 border-b border-gray-100 dark:border-gray-800 flex flex-col gap-4">
          <div class="flex justify-between items-center gap-3">
            <h1 class="text-2xl font-black text-gray-800 dark:text-white tracking-tight">Catálogo POS</h1>
            <div class="flex items-center gap-2">
              <!-- Barcode Scanner Button (F2) -->
              <button
                @click="openScannerModal"
                class="h-9 px-3 rounded-lg border border-brand-200 dark:border-brand-700/50 bg-brand-50 hover:bg-brand-100 dark:bg-brand-900/20 dark:hover:bg-brand-900/40 text-brand-700 dark:text-brand-300 font-semibold text-xs flex items-center gap-1.5 transition-all shadow-sm shrink-0"
                title="Escanear Código de Barras (Atajo: F2)"
              >
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 4v4m0 8v4m18-16v4m0 8v4M7 8v8m3-8v8m3-8v8m4-8v8M4 12h16" />
                </svg>
                <span class="hidden sm:inline">Escanear (F2)</span>
              </button>
              <!-- Search -->
              <div class="relative">
                <svg class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input v-model="busquedaPOS" type="text" placeholder="Buscar por nombre, SKU, código o serie..."
                  class="pl-8 pr-3 py-1.5 h-9 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/10 w-44" />
              </div>
              <!-- Toggle prices -->
              <button
                @click="showPrices = !showPrices"
                :class="showPrices ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20' : 'bg-gray-100 text-gray-500 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700'"
                class="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-lg transition-all shrink-0"
                title="Mostrar/Ocultar Precios"
              >
                $
              </button>
            </div>
          </div>

          <!-- Category Tabs -->
          <div class="flex flex-wrap gap-2 pb-1">
            <button
              v-for="cat in categorias" :key="cat"
              @click="activeCategoria = cat"
              :class="activeCategoria === cat ? 'bg-gray-900 text-white dark:bg-brand-500 shadow-md' : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700'"
              class="px-5 py-2 rounded-xl font-semibold text-sm transition-all whitespace-nowrap"
            >
              {{ cat }}
            </button>
          </div>
        </div>

        <div class="flex-1 p-5 overflow-y-auto custom-scrollbar">
          <div v-if="loading" class="flex justify-center p-10 text-gray-400">
             Cargando productos...
          </div>
          <div v-else-if="productos.length === 0" class="text-center text-gray-400 mt-10">
            No hay productos registrados
          </div>
          <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-6">
            <div v-for="producto in productosFiltrados" :key="producto.id"
                 @click="handleProductClick(producto)"
                 :class="isOutOfStock(producto) ? 'opacity-55 cursor-not-allowed' : 'cursor-pointer'"
                 class="group flex flex-col relative">
               <div class="h-36 sm:h-40 w-full mb-3 overflow-hidden rounded-2xl bg-gray-100 dark:bg-gray-900 relative shadow-sm group-hover:shadow-lg transition-all group-hover:-translate-y-1">
                  <img v-if="producto.imagen_url" :src="producto.imagen_url" loading="lazy" decoding="async" alt="" class="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  <div v-else class="flex h-full items-center justify-center text-gray-400">
                    <svg class="h-8 w-8 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                  </div>
                  <div class="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

                  <!-- Out of Stock Overlay Badge -->
                  <div v-if="isOutOfStock(producto)" class="absolute inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center">
                    <span class="bg-red-600 text-white text-xs font-black px-2.5 py-1 rounded-lg uppercase tracking-wider shadow">Agotado</span>
                  </div>

                  <!-- Price badge -->
                  <div v-if="showPrices" class="absolute top-2 right-2 bg-black/70 backdrop-blur-md px-2.5 py-1.5 rounded-xl shadow-md border border-white/10">
                    <span class="text-[13px] font-black text-white tracking-wide">{{ formatCurrency(producto.precio) }}</span>
                  </div>
               </div>
               <h3 class="font-bold text-gray-800 dark:text-white/90 text-sm line-clamp-2 leading-tight px-1 group-hover:text-brand-600 transition-colors">{{ producto.nombre }}</h3>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══ MODAL: Variaciones ═══ -->
    <Teleport to="body">
      <div v-if="showVariableModal" class="fixed inset-0 z-[999999] flex items-center justify-center p-4" @click.self="closeVariableModal">
        <div class="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" @click="closeVariableModal"></div>
        <div class="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden border border-gray-200 dark:border-gray-700 animate-modal-in">

          <!-- Modal Header -->
          <div class="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center gap-4">
            <div v-if="selectedProducto?.imagen_url" class="h-14 w-14 rounded-xl overflow-hidden shrink-0 shadow-sm">
              <img :src="selectedProducto.imagen_url" loading="eager" decoding="async" alt="" class="h-full w-full object-cover" />
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="text-lg font-bold text-gray-800 dark:text-white truncate">{{ selectedProducto?.nombre }}</h3>
              <p class="text-sm text-brand-600 font-semibold">Selecciona una variación</p>
            </div>
            <button @click="closeVariableModal" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors shrink-0">
              <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <!-- Modal Body: Variables -->
          <div class="flex-1 overflow-y-auto p-5 space-y-5 custom-scrollbar">
            <div class="rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 p-4">
              <div class="space-y-2">
                <button v-for="(variacion, vIdx) in selectedProducto?.variaciones" :key="vIdx"
                  @click="(Number(variacion.stock) || 0) > 0 || selectedProducto?.es_servicio ? selectedVariacion = variacion : null"
                  :disabled="(Number(variacion.stock) || 0) <= 0 && !selectedProducto?.es_servicio"
                  :class="[
                    (Number(variacion.stock) || 0) <= 0 && !selectedProducto?.es_servicio
                      ? 'opacity-40 bg-gray-100 dark:bg-gray-800/40 cursor-not-allowed border-gray-200 dark:border-gray-700'
                      : selectedVariacion?.id === variacion.id
                        ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10 ring-2 ring-brand-500/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800'
                  ]"
                  class="w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all text-left">
                  <div class="flex items-center gap-3">
                    <div :class="[
                      selectedVariacion?.id === variacion.id ? 'bg-brand-500 border-brand-500' : 'border-gray-300 dark:border-gray-600',
                      'rounded-full'
                    ]"
                         class="w-5 h-5 border-2 flex items-center justify-center transition-colors shrink-0">
                      <svg v-if="selectedVariacion?.id === variacion.id" class="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>
                    </div>
                    <span class="text-sm font-medium text-gray-700 dark:text-gray-300">{{ variacion.valor }}</span>
                  </div>
                  <div class="flex items-center gap-3">
                    <span v-if="!selectedProducto?.es_servicio" :class="(Number(variacion.stock) || 0) <= 0 ? 'text-red-500 font-bold' : 'text-gray-400 dark:text-gray-500'" class="text-xs">
                      {{ (Number(variacion.stock) || 0) <= 0 ? 'Agotado' : `${variacion.stock} disp.` }}
                    </span>
                    <span class="text-xs font-bold text-brand-600 dark:text-brand-400">{{ formatCurrency(variacion.precio) }}</span>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="p-5 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
            <div class="flex items-center justify-between mb-3">
              <span class="text-sm text-gray-500">Precio final:</span>
              <span class="text-lg font-black text-brand-600 dark:text-brand-400">{{ formatCurrency(selectedVariacion?.precio || 0) }}</span>
            </div>
            <button @click="confirmAddToCart"
              :disabled="!selectedVariacion || ((Number(selectedVariacion?.stock) || 0) <= 0 && !selectedProducto?.es_servicio)"
              :class="selectedVariacion && ((Number(selectedVariacion?.stock) || 0) > 0 || selectedProducto?.es_servicio) ? 'bg-[#2D5A5A] hover:bg-[#244a4a] shadow-md hover:shadow-lg active:scale-[0.98]' : 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed'"
              class="w-full py-3.5 rounded-xl text-white font-bold transition-all flex items-center justify-center gap-2">
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
              Agregar a la Orden
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ═══ MODAL: Payment ═══ -->
    <Teleport to="body">
      <div v-if="showPaymentModal" class="fixed inset-0 z-[999999] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" @click="closePaymentModal"></div>
        <div class="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md max-h-[calc(100vh-2rem)] flex flex-col border border-gray-200 dark:border-gray-700 animate-modal-in">

          <!-- Header -->
          <div class="p-5 border-b border-gray-100 dark:border-gray-800 rounded-t-2xl shrink-0">
            <h3 class="text-lg font-bold text-gray-800 dark:text-white">Cobrar Orden</h3>
            <p class="text-sm text-gray-500 mt-0.5">Completa los datos para procesar el pago</p>
          </div>

          <!-- Body (con scroll si no cabe en pantalla) -->
          <div class="p-5 space-y-5 overflow-y-auto min-h-0">
            <!-- Resumen -->
            <div class="rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 p-4">
              <div class="flex justify-between text-sm mb-1">
                <span class="text-gray-500">{{ cart.length }} producto(s)</span>
                <span class="text-gray-500">Subtotal: {{ formatCurrency(subtotal) }}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="font-bold text-gray-800 dark:text-white">Total a cobrar</span>
                <span class="text-2xl font-black text-brand-600 dark:text-brand-400">{{ formatCurrency(subtotal) }}</span>
              </div>
            </div>

            <!-- Método de pago -->
            <div>
              <label class="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-400">Método de Pago</label>
              <div class="grid grid-cols-4 gap-2">
                <button v-for="method in paymentMethods" :key="method.value"
                  @click="paymentData.method = method.value"
                  :class="paymentData.method === method.value
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10 ring-2 ring-brand-500/20 text-brand-700 dark:text-brand-400'
                    : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800'"
                  class="flex flex-col items-center gap-2 p-3 rounded-xl border transition-all">
                  <div :class="paymentData.method === method.value ? 'text-brand-500' : 'text-gray-400 dark:text-gray-500'" class="w-6 h-6 shrink-0 flex items-center justify-center" v-html="method.svg"></div>
                  <span class="text-xs font-semibold">{{ method.label }}</span>
                </button>
              </div>
            </div>

            <!-- Pago dividido: cuánto en cada método -->
            <div v-if="paymentData.method === 'dividido'" class="space-y-2">
              <div v-for="m in metodosSimples" :key="m.value" class="flex items-center gap-3">
                <span class="w-28 text-sm text-gray-600 dark:text-gray-400">{{ m.label }}</span>
                <div class="relative flex-1">
                  <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input v-model="paymentData.split[m.value]" type="number" min="0" step="0.01" placeholder="0.00"
                    class="w-full h-10 rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent pl-7 pr-3 text-sm text-right text-gray-900 dark:text-white/90 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20" />
                </div>
                <button type="button" @click="completarCon(m.value)" class="text-[11px] font-semibold text-brand-600 hover:underline whitespace-nowrap" title="Poner aquí lo que falta">Resto</button>
              </div>
              <p class="text-xs text-right font-semibold" :class="Math.abs(faltaPorAsignar) < 0.01 ? 'text-green-600' : 'text-orange-600'">
                {{ Math.abs(faltaPorAsignar) < 0.01 ? 'Pago completo' : faltaPorAsignar > 0 ? `Falta asignar ${formatCurrency(faltaPorAsignar)}` : `Sobran ${formatCurrency(-faltaPorAsignar)}` }}
              </p>
            </div>

            <!-- Efectivo: cuánto entrega el cliente y cuánto cambio se da -->
            <div v-if="efectivoACobrar > 0" class="rounded-xl border border-gray-200 dark:border-gray-700 p-3 space-y-2">
              <div class="flex items-center gap-3">
                <label class="w-28 text-sm font-medium text-gray-700 dark:text-gray-300">Recibe</label>
                <div class="relative flex-1">
                  <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
                  <input v-model="paymentData.recibido" type="number" min="0" step="0.01" :placeholder="efectivoACobrar.toFixed(2)"
                    class="w-full h-11 rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent pl-7 pr-3 text-base font-bold text-right text-gray-900 dark:text-white/90 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20" />
                </div>
              </div>
              <div class="flex flex-wrap justify-end gap-1.5">
                <button v-for="b in billetesSugeridos" :key="b" type="button" @click="paymentData.recibido = String(b)"
                  class="px-2.5 py-1 rounded-lg border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:border-brand-500 hover:text-brand-600">
                  {{ formatCurrency(b) }}
                </button>
              </div>
              <div class="flex justify-between items-center pt-2 border-t border-gray-100 dark:border-gray-800">
                <span class="text-sm text-gray-500">Efectivo a cobrar {{ formatCurrency(efectivoACobrar) }}</span>
                <span v-if="recibidoInsuficiente" class="text-sm font-bold text-error-500">Faltan {{ formatCurrency(efectivoACobrar - recibidoNum) }}</span>
                <span v-else class="text-lg font-black text-green-600">Cambio {{ formatCurrency(cambioCalculado) }}</span>
              </div>
            </div>

            <!-- Datos del Cliente -->
            <div>
              <label class="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-400">Datos del Cliente</label>
              <div class="grid grid-cols-2 gap-3 relative">
                <!-- Autocomplete Input -->
                <div class="relative">
                  <input v-model="paymentData.nombre" 
                    @input="buscarClientes"
                    @blur="cerrarSugerencias"
                    @focus="buscarClientes"
                    type="text" 
                    placeholder="Nombre completo" 
                    autocomplete="off"
                    class="w-full h-11 rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent px-4 text-sm text-gray-900 dark:text-white/90 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20" />
                  
                  <!-- Sugerencias -->
                  <div v-if="clienteSugerencias.length > 0 && mostrarSugerencias" class="absolute z-[99999] top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl overflow-hidden max-h-48 overflow-y-auto">
                    <button v-for="c in clienteSugerencias" :key="c.id" type="button" @mousedown.prevent="seleccionarCliente(c)" class="w-full flex items-center gap-3 px-3 py-2 hover:bg-brand-50 dark:hover:bg-brand-500/10 text-left transition-colors border-b border-gray-50 dark:border-gray-700/50 last:border-0">
                      <div class="w-7 h-7 rounded-full bg-brand-100 dark:bg-brand-500/20 flex items-center justify-center shrink-0">
                        <span class="text-[10px] font-bold text-brand-700 dark:text-brand-400">{{ c.nombre.charAt(0).toUpperCase() }}</span>
                      </div>
                      <div class="min-w-0">
                        <p class="text-[13px] font-semibold text-gray-800 dark:text-white truncate">{{ c.nombre }}</p>
                        <p v-if="c.telefono" class="text-[10px] text-gray-500 truncate">{{ c.telefono }}</p>
                      </div>
                    </button>
                  </div>
                </div>
                
                <input v-model="paymentData.telefono" @input="paymentData.telefono = ($event.target as HTMLInputElement).value.replace(/\D/g, '').slice(0, 10)" maxlength="10" type="tel" placeholder="Teléfono" class="w-full h-11 rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent px-4 text-sm text-gray-900 dark:text-white/90 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20" />
              </div>
            </div>
            
          </div>

          <!-- Footer -->
          <div class="p-5 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 flex gap-3 rounded-b-2xl shrink-0">
            <button @click="closePaymentModal" class="flex-1 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold text-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">Cancelar</button>
            <button @click="processPayment"
              :disabled="!pagoValido || isProcessingPayment"
              :class="pagoValido && !isProcessingPayment ? 'bg-[#2D5A5A] hover:bg-[#244a4a] shadow-md active:scale-[0.98]' : 'bg-gray-300 dark:bg-gray-700 cursor-not-allowed'"
              class="flex-1 py-3 rounded-xl text-white font-bold text-sm transition-all flex items-center justify-center gap-2">
              <div v-if="isProcessingPayment" class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
              <svg v-else class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
              {{ isProcessingPayment ? 'Procesando...' : 'Pagar' }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ═══ MODAL: Order Confirmation ═══ -->
    <Teleport to="body">
      <div v-if="showConfirmationModal" class="fixed inset-0 z-[1000000] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"></div>
        <div class="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-200 dark:border-gray-700 animate-modal-in text-center">
          <div class="p-8">
            <div class="mx-auto w-16 h-16 rounded-full bg-green-100 dark:bg-green-500/10 flex items-center justify-center mb-4">
              <svg class="h-8 w-8 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
            </div>
            <h3 class="text-xl font-bold text-gray-800 dark:text-white mb-1">¡Pago Exitoso!</h3>
            <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">La venta ha sido procesada correctamente en Sansah Bikes.</p>
            <div class="rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 p-4 mb-2 space-y-2">
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">Orden</span>
                <span class="font-bold text-gray-800 dark:text-white">#{{ confirmedOrder.orderNum }}</span>
              </div>
              <div class="flex justify-between text-sm">
                <span class="text-gray-500">Pago</span>
                <span class="font-medium text-gray-800 dark:text-white">{{ confirmedOrder.methodLabel }}</span>
              </div>
              <template v-if="confirmedOrder.pagos.length > 1">
                <div v-for="pg in confirmedOrder.pagos" :key="pg.metodo" class="flex justify-between text-xs pl-3">
                  <span class="text-gray-500">{{ pg.metodo }}</span>
                  <span class="text-gray-700 dark:text-gray-300">{{ formatCurrency(pg.monto) }}</span>
                </div>
              </template>
              <div v-if="confirmedOrder.recibido != null" class="flex justify-between text-sm">
                <span class="text-gray-500">Recibido</span>
                <span class="font-medium text-gray-800 dark:text-white">{{ formatCurrency(confirmedOrder.recibido) }}</span>
              </div>
              <div v-if="confirmedOrder.cambio != null" class="flex justify-between text-sm">
                <span class="text-gray-500">Cambio</span>
                <span class="font-black text-green-600">{{ formatCurrency(confirmedOrder.cambio) }}</span>
              </div>
              <div class="pt-2 border-t border-gray-200 dark:border-gray-700 flex justify-between">
                <span class="font-bold text-gray-800 dark:text-white">Total</span>
                <span class="font-black text-brand-600 dark:text-brand-400">{{ formatCurrency(confirmedOrder.total) }}</span>
              </div>
            </div>
          </div>
          <div class="px-6 pb-6 space-y-2.5">
            <button
              @click="imprimirTicketVenta"
              class="w-full py-3 rounded-xl border-2 border-brand-500 text-brand-600 dark:text-brand-400 font-bold text-sm hover:bg-brand-50 dark:hover:bg-brand-500/10 transition-all shadow-sm active:scale-[0.98] flex items-center justify-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="6 9 6 2 18 2 18 9"></polyline>
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                <rect x="6" y="14" width="12" height="8"></rect>
              </svg>
              Imprimir Ticket
            </button>
            <button @click="closeConfirmationModal" class="w-full py-3 rounded-xl bg-[#2D5A5A] text-white font-bold text-sm hover:bg-[#244a4a] transition-all shadow-md active:scale-[0.98]">Nueva Venta</button>
          </div>
        </div>
      </div>
    </Teleport>
    <!-- ═══ MODAL: Clear Cart Confirmation ═══ -->
    <Teleport to="body">
      <!-- Modal: Cotizaciones guardadas (issue #22) -->
      <div v-if="showCotizacionesModal" class="fixed inset-0 z-[1000000] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" @click="showCotizacionesModal = false"></div>
        <div class="relative w-full max-w-2xl max-h-[80vh] flex flex-col bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 animate-modal-in">
          <div class="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
            <h3 class="text-lg font-bold text-gray-800 dark:text-white shrink-0">Cotizaciones</h3>
            <input v-model="cotizacionesQuery" @input="buscarCotizaciones" type="text" placeholder="Buscar por folio, cliente o teléfono"
              class="flex-1 h-10 px-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/30" />
            <button @click="showCotizacionesModal = false" class="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
          </div>
          <div class="flex-1 overflow-y-auto custom-scrollbar">
            <p v-if="cargandoCotizaciones" class="p-6 text-center text-sm text-gray-400">Cargando…</p>
            <p v-else-if="cotizaciones.length === 0" class="p-6 text-center text-sm text-gray-400">No hay cotizaciones guardadas.</p>
            <div v-for="c in cotizaciones" :key="c.id" class="px-4 py-3 border-b border-gray-50 dark:border-gray-800 flex items-center gap-3">
              <div class="flex-1 min-w-0">
                <p class="text-sm font-bold text-gray-800 dark:text-white">
                  {{ c.folio }}
                  <span class="ml-1 text-[10px] font-semibold px-1.5 py-0.5 rounded" :class="c.estado === 'Cobrada' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300' : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300'">{{ c.estado }}</span>
                </p>
                <p class="text-xs text-gray-500 dark:text-gray-400 truncate">{{ c.nombre || 'Sin cliente' }}<span v-if="c.telefono"> · {{ c.telefono }}</span> · {{ new Date(c.created_at).toLocaleDateString('es-MX') }} · {{ c.items.length }} concepto(s)</p>
              </div>
              <span class="text-sm font-black text-gray-800 dark:text-white shrink-0">{{ formatCurrency(c.total) }}</span>
              <button @click="descargarPdfCotizacion(c)" class="shrink-0 px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800">PDF</button>
              <button v-if="c.estado === 'Abierta'" @click="cargarCotizacion(c)" class="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#2D5A5A] text-white text-xs font-semibold hover:bg-[#244a4a]">Abrir</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal: Cuentas en espera -->
      <div v-if="showEsperaModal" class="fixed inset-0 z-[1000000] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" @click="showEsperaModal = false"></div>
        <div class="relative w-full max-w-lg max-h-[85vh] flex flex-col bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 animate-modal-in">
          <div class="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
            <div>
              <h3 class="text-lg font-bold text-gray-800 dark:text-white">Cuentas en espera</h3>
              <p class="text-xs text-gray-500">Deja una cuenta guardada mientras atiendes a otro cliente.</p>
            </div>
            <button @click="showEsperaModal = false" class="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
          </div>

          <!-- Poner la cuenta actual en espera -->
          <div class="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-800/30">
            <template v-if="cart.length">
              <label class="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
                Cuenta actual: {{ cart.length }} producto(s) · {{ formatCurrency(subtotal) }}
              </label>
              <div class="flex gap-2">
                <input v-model="nombreEspera" @keydown.enter.prevent="ponerEnEspera" type="text" placeholder="Nombre o seña del cliente (opcional)"
                  class="flex-1 h-10 px-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/30" />
                <button @click="ponerEnEspera" class="shrink-0 px-4 h-10 rounded-lg bg-[#F28C28] hover:bg-[#D9771A] text-white text-sm font-bold transition-colors">Poner en espera</button>
              </div>
            </template>
            <p v-else class="text-sm text-gray-500">La cuenta actual está vacía.</p>
          </div>

          <div class="flex-1 overflow-y-auto custom-scrollbar">
            <p v-if="ventasEnEspera.length === 0" class="p-6 text-center text-sm text-gray-400">No hay cuentas en espera.</p>
            <div v-for="v in ventasEnEspera" :key="v.id" class="px-4 py-3 border-b border-gray-50 dark:border-gray-800 flex items-center gap-3">
              <div class="flex-1 min-w-0">
                <p class="text-sm font-bold text-gray-800 dark:text-white truncate">{{ v.nombre }}</p>
                <p class="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {{ v.cart.length }} producto(s) · desde las {{ new Date(v.creada).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) }}
                  <span v-if="v.cotizacion"> · {{ v.cotizacion.folio }}</span>
                </p>
              </div>
              <span class="text-sm font-black text-gray-800 dark:text-white shrink-0">{{ formatCurrency(totalDe(v.cart)) }}</span>
              <button @click="descartarEspera(v.id)" class="shrink-0 px-2.5 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 hover:text-error-500 hover:border-error-300">Descartar</button>
              <button @click="retomarEspera(v.id)" class="shrink-0 px-2.5 py-1.5 rounded-lg bg-[#2D5A5A] text-white text-xs font-semibold hover:bg-[#244a4a]">Retomar</button>
            </div>
          </div>
          <p v-if="cart.length && ventasEnEspera.length" class="px-4 py-2 text-[11px] text-gray-500 border-t border-gray-100 dark:border-gray-800">
            Al retomar otra cuenta, la cuenta actual se pone en espera automáticamente.
          </p>
        </div>
      </div>

      <div v-if="showClearModal" class="fixed inset-0 z-[1000000] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" @click="showClearModal = false"></div>
        <div class="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden border border-gray-200 dark:border-gray-700 animate-modal-in text-center">
          <div class="p-8">
            <div class="mx-auto w-16 h-16 rounded-full bg-red-100 dark:bg-red-500/10 flex items-center justify-center mb-4">
              <svg class="h-8 w-8 text-red-600 dark:text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </div>
            <h3 class="text-xl font-bold text-gray-800 dark:text-white mb-1">¿Limpiar Orden?</h3>
            <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">Se eliminarán todos los productos de la venta actual. Esta acción no se puede deshacer.</p>
          </div>
          <div class="px-6 pb-6 flex gap-3">
            <button @click="showClearModal = false" class="flex-1 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold text-sm hover:bg-gray-100 dark:hover:bg-gray-800 transition-all">Cancelar</button>
            <button @click="confirmClearCart" class="flex-1 py-3 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 transition-all shadow-md active:scale-[0.98]">Limpiar Orden</button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ═══ MODAL: Lector / Escáner de Código de Barras ═══ -->
    <Teleport to="body">
      <div v-if="showScannerModal" class="fixed inset-0 z-[1000000] flex items-center justify-center p-4">
        <div class="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" @click="closeScannerModal"></div>
        <div class="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-gray-200 dark:border-gray-700 animate-modal-in flex flex-col max-h-[90vh]">
          <!-- Modal Header -->
          <div class="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between bg-gray-50/50 dark:bg-gray-800/30">
            <div class="flex items-center gap-2.5">
              <div class="h-10 w-10 rounded-xl bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 4v4m0 8v4m18-16v4m0 8v4M7 8v8m3-8v8m3-8v8m4-8v8M4 12h16" />
                </svg>
              </div>
              <div>
                <h3 class="text-base font-bold text-gray-800 dark:text-white">Lector de Código de Barras</h3>
                <p class="text-xs text-gray-400">Escanea con la pistola lectora o escribe el código (F2)</p>
              </div>
            </div>
            <button @click="closeScannerModal" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
              <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-5 space-y-4 overflow-y-auto custom-scrollbar">
            <!-- Input Scanner -->
            <div>
              <label class="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
                Código Escaneado o Manual (Presiona Enter)
              </label>
              <div class="relative">
                <input
                  ref="barcodeInputRef"
                  v-model="barcodeInputValue"
                  @keydown.enter="handleManualBarcodeSubmit"
                  type="text"
                  placeholder="Ej. 7501234567890..."
                  class="w-full h-11 pl-4 pr-16 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-mono shadow-sm"
                />
                <button
                  @click="handleManualBarcodeSubmit"
                  class="absolute right-2 top-1/2 -translate-y-1/2 h-7 px-2.5 rounded-lg bg-brand-500 text-white text-xs font-bold hover:bg-brand-600 transition-all flex items-center justify-center"
                >
                  Enter
                </button>
              </div>
            </div>

            <!-- Success Feedback -->
            <div v-if="scannedProductSuccess" class="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 dark:border-emerald-800/40 dark:bg-emerald-950/20 flex items-center gap-3">
              <div class="h-10 w-10 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0">
                <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
              </div>
              <div class="flex-1 min-w-0">
                <p class="text-xs font-bold text-emerald-800 dark:text-emerald-300">¡Producto Agregado a la Venta!</p>
                <p class="text-xs text-emerald-700 dark:text-emerald-400 truncate">{{ scannedProductSuccess.nombre }}</p>
                <p class="text-xs font-extrabold text-emerald-900 dark:text-emerald-200">{{ formatCurrency(scannedProductSuccess.precio) }}</p>
              </div>
            </div>

            <!-- Not Found State -->
            <div v-if="barcodeNotFoundCode" class="space-y-4 p-4 rounded-xl border border-amber-200 bg-amber-50/60 dark:border-amber-800/40 dark:bg-amber-950/20">
              <div class="flex items-start gap-2.5">
                <svg class="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <div class="flex-1">
                  <h4 class="text-xs font-bold text-amber-900 dark:text-amber-300">Código no registrado en catálogo</h4>
                  <p class="text-xs text-amber-700 dark:text-amber-400 font-mono mt-0.5">Código detectado: "{{ barcodeNotFoundCode }}"</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">Puedes vincularlo al instante a un producto existente o crear uno nuevo:</p>
                </div>
              </div>

              <!-- Options -->
              <div class="flex flex-col gap-2 pt-2 border-t border-amber-200/60 dark:border-amber-800/40">
                <button
                  @click="showLinkingSearch = !showLinkingSearch"
                  class="w-full py-2 px-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center justify-between transition-all"
                >
                  <span>🔗 Vincular a producto existente</span>
                  <span>{{ showLinkingSearch ? '▲' : '▼' }}</span>
                </button>

                <!-- Search dropdown to link -->
                <div v-if="showLinkingSearch" class="space-y-2 pt-1">
                  <input
                    v-model="linkSearchQuery"
                    type="text"
                    placeholder="Buscar producto existente..."
                    class="w-full h-9 px-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs text-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-500"
                  />
                  <div class="max-h-40 overflow-y-auto custom-scrollbar border border-gray-200 dark:border-gray-700 rounded-lg divide-y divide-gray-100 dark:divide-gray-800 bg-white dark:bg-gray-800">
                    <div
                      v-for="p in linkFilteredProducts"
                      :key="p.id"
                      @click="linkBarcodeToProduct(p)"
                      class="p-2 text-xs flex items-center justify-between hover:bg-brand-50 dark:hover:bg-brand-900/20 cursor-pointer transition-colors"
                    >
                      <span class="font-medium text-gray-800 dark:text-white truncate mr-2">{{ p.nombre }}</span>
                      <span class="font-bold text-brand-600 shrink-0">{{ formatCurrency(p.precio) }}</span>
                    </div>
                    <div v-if="linkFilteredProducts.length === 0" class="p-3 text-center text-xs text-gray-400">
                      No hay productos coincidentes
                    </div>
                  </div>
                </div>

                <!-- Create new product -->
                <button
                  @click="goToCreateProductWithBarcode"
                  class="w-full py-2 px-3 rounded-lg bg-gray-900 text-white dark:bg-white dark:text-gray-900 text-xs font-bold hover:bg-gray-800 dark:hover:bg-gray-100 transition-all flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <svg class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/></svg>
                  <span>Crear nuevo producto con este código</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 flex justify-end">
            <button
              @click="closeScannerModal"
              class="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all"
            >
              Cerrar (Esc)
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Toast Notification -->
    <transition name="fade">
      <div v-if="toastMessage" class="fixed bottom-6 right-6 z-[9999999] px-4 py-3 rounded-xl bg-gray-900/95 text-white dark:bg-white dark:text-gray-900 shadow-2xl flex items-center gap-2.5 border border-gray-700 text-xs font-semibold">
        <svg class="h-4 w-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"/></svg>
        <span>{{ toastMessage }}</span>
      </div>
    </transition>
  </AdminLayout>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';
import AdminLayout from '@/components/layout/AdminLayout.vue';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SANSAH_LOGO_B64, SANSAH_COLORS } from '@/utils/pdfBrand';
import { printThermalTicket, type TicketItem } from '@/utils/thermalTicketPdf';
import { productMatches, findByCode, seriesDisponibles } from '@/utils/productSearch';
import { useAuth } from '@/composables/useAuth';

const router = useRouter();
const { token } = useAuth();

const productos = ref<any[]>([]);
const loading = ref(true);
const cart = ref<any[]>([]);
const showPrices = ref(true);
const busquedaPOS = ref('');
const activeCategoria = ref('Todos');
const currentOrderNum = ref(Math.floor(Math.random() * 9000) + 1000);

// ── Barcode Scanner State ──
const showScannerModal = ref(false);
const barcodeInputValue = ref('');
const barcodeInputRef = ref<HTMLInputElement | null>(null);
const scannedProductSuccess = ref<any>(null);
const barcodeNotFoundCode = ref('');
const showLinkingSearch = ref(false);
const linkSearchQuery = ref('');
const toastMessage = ref('');
let toastTimeout: any = null;

const linkFilteredProducts = computed(() => {
  if (!linkSearchQuery.value.trim()) return productos.value.slice(0, 8);
  const q = linkSearchQuery.value.toLowerCase().trim();
  return productos.value.filter((p: any) => productMatches(p, q)).slice(0, 10);
});

const showToast = (msg: string) => {
  toastMessage.value = msg;
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toastMessage.value = '';
  }, 2800);
};

// Subtle Web Audio API feedback beep
const playBeep = (success = true) => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const audioCtx = new AudioContextClass();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'sine';
    if (success) {
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } else {
      osc.frequency.setValueAtTime(320, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.25);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.25);
    }
  } catch {
    // Silent fail if AudioContext is blocked by browser policy
  }
};

const openScannerModal = () => {
  showScannerModal.value = true;
  barcodeNotFoundCode.value = '';
  scannedProductSuccess.value = null;
  showLinkingSearch.value = false;
  linkSearchQuery.value = '';
  nextTick(() => {
    barcodeInputRef.value?.focus();
  });
};

const closeScannerModal = () => {
  showScannerModal.value = false;
  barcodeNotFoundCode.value = '';
  scannedProductSuccess.value = null;
  showLinkingSearch.value = false;
  linkSearchQuery.value = '';
};

const processScannedCode = (rawCode: string) => {
  if (!rawCode) return;
  const cleanCode = rawCode.trim().toLowerCase();

  // Busca por código de barras, SKU o número de serie (de producto o variante)
  const match = findByCode(productos.value, cleanCode);

  if (match && match.variacion) {
    const foundProductWithVar = match.producto;
    const foundVar = match.variacion;
    const ok = addVariationToCart(foundProductWithVar, foundVar, match.serie);
    if (ok) {
      playBeep(true);
      showToast(`✓ Agregado: ${foundProductWithVar.nombre} (${foundVar.valor})${match.serie ? ` · Serie ${match.serie}` : ''}`);
      scannedProductSuccess.value = foundProductWithVar;
      barcodeNotFoundCode.value = '';
      barcodeInputValue.value = '';
      nextTick(() => {
        barcodeInputRef.value?.focus();
      });
    }
    return;
  }

  const found = match ? match.producto : null;
  if (found && match?.serie) {
    if (addToCartDirect(found, match.serie)) {
      playBeep(true);
      showToast(`✓ Agregado: ${found.nombre} · Serie ${match.serie}`);
      scannedProductSuccess.value = found;
      barcodeNotFoundCode.value = '';
      barcodeInputValue.value = '';
      nextTick(() => barcodeInputRef.value?.focus());
    }
    return;
  }

  if (found) {
    if (isOutOfStock(found)) {
      playBeep(false);
      showToast(`⚠️ Producto agotado: "${found.nombre}" no tiene existencias`);
      return;
    }
    playBeep(true);
    handleProductClick(found);
    showToast(`✓ Agregado: ${found.nombre}`);
    scannedProductSuccess.value = found;
    barcodeNotFoundCode.value = '';
    barcodeInputValue.value = '';
    nextTick(() => {
      barcodeInputRef.value?.focus();
    });
  } else {
    playBeep(false);
    barcodeNotFoundCode.value = rawCode.trim();
    scannedProductSuccess.value = null;
    showScannerModal.value = true;
    showLinkingSearch.value = false;
    linkSearchQuery.value = '';
    nextTick(() => {
      barcodeInputRef.value?.focus();
    });
  }
};

const handleManualBarcodeSubmit = () => {
  if (!barcodeInputValue.value.trim()) return;
  const code = barcodeInputValue.value.trim();
  barcodeInputValue.value = '';
  processScannedCode(code);
};

const linkBarcodeToProduct = async (product: any) => {
  if (!barcodeNotFoundCode.value || !product) return;
  const codeToLink = barcodeNotFoundCode.value.trim();
  try {
    const API_URL = import.meta.env.VITE_API_URL || '';
    await axios.patch(`${API_URL}/api/products/${product.id}/barcode`, {
      codigo_barras: codeToLink
    });
    // Update local memory
    product.codigo_barras = codeToLink;
    playBeep(true);
    handleProductClick(product);
    showToast(`✓ Código vinculado y agregado: ${product.nombre}`);
    scannedProductSuccess.value = product;
    barcodeNotFoundCode.value = '';
    showLinkingSearch.value = false;
  } catch (err: any) {
    alert(err.response?.data?.error || 'Error al vincular el código de barras');
  }
};

const goToCreateProductWithBarcode = () => {
  const code = barcodeNotFoundCode.value.trim();
  closeScannerModal();
  router.push(`/productos/nuevo?codigo_barras=${encodeURIComponent(code)}`);
};

// Global keystroke listener for physical barcode gun (< 65ms per keystroke) & F2
let barcodeBuffer = '';
let lastKeyTime = 0;

const handleGlobalKeydown = (e: KeyboardEvent) => {
  if (e.key === 'F2') {
    e.preventDefault();
    openScannerModal();
    return;
  }

  if (e.key === 'Escape' && showScannerModal.value) {
    closeScannerModal();
    return;
  }

  const activeEl = document.activeElement;
  const isScannerInput = activeEl === barcodeInputRef.value;
  const isOtherInput = activeEl && !isScannerInput &&
    (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'SELECT');

  const now = Date.now();
  const diff = now - lastKeyTime;
  lastKeyTime = now;

  if (e.key === 'Enter') {
    if (barcodeBuffer.length >= 2 && (diff < 65 || !isOtherInput)) {
      e.preventDefault();
      const code = barcodeBuffer.trim();
      barcodeBuffer = '';
      processScannedCode(code);
      return;
    }
    barcodeBuffer = '';
    return;
  }

  if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
    if (isOtherInput && diff > 75) {
      barcodeBuffer = '';
    } else if (diff > 80) {
      barcodeBuffer = e.key;
    } else {
      barcodeBuffer += e.key;
    }
  }
};

// ── Variable Modal State ──
const showVariableModal = ref(false);
const selectedProducto = ref<any>(null);
const selectedVariacion = ref<any>(null);

// ── Payment Modal State ──
const showPaymentModal = ref(false);
const showConfirmationModal = ref(false);
const showClearModal = ref(false);
const pagoVacio = () => ({
  method: '', nombre: '', telefono: '',
  recibido: '',                                              // efectivo que entrega el cliente
  split: { efectivo: '', tarjeta: '', transferencia: '' } as Record<string, string>, // pago dividido
});
const paymentData = ref(pagoVacio());
const prefilledClientInfo = ref({ nombre: '', telefono: '' });
const isProcessingPayment = ref(false);
const confirmedOrder = ref<{
  orderNum: number | string;
  methodLabel: string;
  total: number;
  subtotal: number;
  cliente: string;
  fecha: string;
  items: TicketItem[];
  pagos: { metodo: string; monto: number }[];
  recibido: number | null;
  cambio: number | null;
}>({
  orderNum: 0,
  methodLabel: '',
  total: 0,
  subtotal: 0,
  cliente: '',
  fecha: '',
  items: [],
  pagos: [],
  recibido: null,
  cambio: null,
});
const paymentMethods = [
  { value: 'efectivo', label: 'Efectivo', svg: `<svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z"/></svg>` },
  { value: 'tarjeta', label: 'Tarjeta', svg: `<svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-5.625-12h17.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125H3.375a1.125 1.125 0 0 1-1.125-1.125V4.875c0-.621.504-1.125 1.125-1.125Z"/></svg>` },
  { value: 'transferencia', label: 'Transferencia', svg: `<svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0 0 12 9.75c-2.551 0-5.053.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75Z"/></svg>` }
];
// Los tres métodos reales (sin "Dividido")
const metodosSimples = paymentMethods.slice(0, 3);
paymentMethods.push({
  value: 'dividido', label: 'Dividido',
  svg: `<svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5Z"/></svg>`,
});

const redondear = (n: number) => Math.round(n * 100) / 100;
const num = (v: unknown) => parseFloat(String(v ?? '')) || 0;

const totalSplit = computed(() =>
  redondear(metodosSimples.reduce((acc, m) => acc + num(paymentData.value.split[m.value]), 0)));
const faltaPorAsignar = computed(() => redondear(subtotal.value - totalSplit.value));

// Pon en un método lo que falta para completar el total
const completarCon = (metodo: string) => {
  const actual = num(paymentData.value.split[metodo]);
  const resto = redondear(actual + faltaPorAsignar.value);
  paymentData.value.split[metodo] = resto > 0 ? resto.toFixed(2) : '';
};

// Cuánto se cobra en efectivo (todo, si el método es efectivo; la parte, si es dividido)
const efectivoACobrar = computed(() => {
  if (paymentData.value.method === 'efectivo') return redondear(subtotal.value);
  if (paymentData.value.method === 'dividido') return redondear(num(paymentData.value.split.efectivo));
  return 0;
});
// Si no se captura lo recibido, se toma como pago exacto
const recibidoNum = computed(() =>
  paymentData.value.recibido === '' ? efectivoACobrar.value : redondear(num(paymentData.value.recibido)));
const recibidoInsuficiente = computed(() => recibidoNum.value + 0.001 < efectivoACobrar.value);
const cambioCalculado = computed(() => redondear(Math.max(0, recibidoNum.value - efectivoACobrar.value)));

// Billetes sugeridos para cobrar rápido en efectivo
const billetesSugeridos = computed(() => {
  const t = efectivoACobrar.value;
  if (t <= 0) return [];
  const opciones = new Set<number>([t]);
  for (const b of [50, 100, 200, 500, 1000]) {
    const redondeo = Math.ceil(t / b) * b;
    if (redondeo > t) opciones.add(redondeo);
  }
  return Array.from(opciones).sort((a, b) => a - b).slice(0, 5);
});

const pagoValido = computed(() => {
  const m = paymentData.value.method;
  if (!m) return false;
  if (m === 'dividido') {
    const partes = metodosSimples.filter(x => num(paymentData.value.split[x.value]) > 0).length;
    if (partes === 0 || Math.abs(faltaPorAsignar.value) >= 0.01) return false;
  }
  if (efectivoACobrar.value > 0 && recibidoInsuficiente.value) return false;
  return true;
});

// Desglose que se guarda en la venta y se imprime en el ticket
const desglosePagos = (): { metodo: string; monto: number }[] => {
  const m = paymentData.value.method;
  if (m === 'dividido') {
    return metodosSimples
      .map(x => ({ metodo: x.label, monto: redondear(num(paymentData.value.split[x.value])) }))
      .filter(p => p.monto > 0);
  }
  const label = paymentMethods.find(x => x.value === m)?.label || 'Efectivo';
  return [{ metodo: label, monto: redondear(subtotal.value) }];
};


// ── Categories ──
const categorias = computed(() => {
  const cats = new Set(productos.value.map(p => p.tienda || 'General'));
  return ['Todos', ...Array.from(cats)].filter(Boolean);
});

const productosFiltrados = computed(() => {
  let lista = productos.value;
  if (activeCategoria.value !== 'Todos') {
    lista = lista.filter(p => (p.tienda || 'General') === activeCategoria.value);
  }
  if (busquedaPOS.value.trim()) {
    lista = lista.filter(p => productMatches(p, busquedaPOS.value));
  }
  return lista;
});

// ── Fetch ──
const fetchProductos = async () => {
  try {
    const res = await axios.get((import.meta.env.VITE_API_URL || '') + '/api/products');
    // Solo mostrar productos visibles en tienda/POS
    productos.value = res.data.filter((p: any) => p.es_publico_pos !== false);
  } catch (e) {
    console.error('Error al cargar productos:', e);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchProductos();

  // Recuperar la cuenta que estaba abierta (si se recargó la página o se cambió de sección)
  restaurarCuentaActual();

  const pendingService = localStorage.getItem('sansah_pending_service');
  if (pendingService) {
    // Llega un servicio de Taller: la cuenta que estaba abierta no se pierde, pasa a espera
    if (cart.value.length) guardarCuentaActual();
    try {
      const srv = JSON.parse(pendingService);
      
      prefilledClientInfo.value.nombre = srv.cliente || '';
      prefilledClientInfo.value.telefono = srv.telefono || '';

      // 1. Añadir el servicio principal (costo base)
      cart.value.push({
        producto: {
          id: `taller-${srv.id}`,
          nombre: `Servicio: ${srv.bicicleta} - ${srv.cliente}`,
          precio: parseFloat(srv.costo) || 0,
          es_servicio: true,
          imagen_url: '' // Placeholder nativo del POS
        },
        cantidad: 1,
        variacionSeleccionada: null
      });
      
      // 2. Añadir las refacciones extra (si existen)
      if (Array.isArray(srv.piezas)) {
        srv.piezas.forEach((pieza: any) => {
          // Piezas con variación (issue #21): se envían con nombre real + variante
          // para que el servidor descuente el stock de la variación correcta.
          const precio = parseFloat(pieza.precio) || 0;
          cart.value.push({
            producto: {
              id: pieza.id,
              nombre: pieza.variante ? (pieza.nombre_producto || pieza.nombre) : pieza.nombre,
              precio,
              imagen_url: pieza.imagen_url || ''
            },
            cantidad: 1,
            variacionSeleccionada: pieza.variante
              ? { id: pieza.variacion_id, valor: pieza.variante, precio }
              : null
          });
        });
      }
      
      localStorage.removeItem('sansah_pending_service');
    } catch(e) {
      console.error("Error parsing pending service", e);
    }
  }

  window.addEventListener('keydown', handleGlobalKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown);
  if (toastTimeout) clearTimeout(toastTimeout);
});

// ── Stock Check Helper ──
const isOutOfStock = (producto: any) => {
  if (!producto) return false;
  if (producto.es_servicio) return false;
  if (producto.es_variable) {
    const totalVarStock = (producto.variaciones || []).reduce(
      (acc: number, v: any) => acc + (Number(v.stock) || 0),
      0
    );
    return totalVarStock <= 0;
  }
  return (Number(producto.stock) || 0) <= 0;
};

// ── Product Click Handler ──
const handleProductClick = (producto: any) => {
  if (isOutOfStock(producto)) {
    playBeep(false);
    showToast(`⚠️ Producto agotado: "${producto.nombre}" no tiene existencias`);
    return;
  }

  if (producto.es_variable && producto.variaciones && producto.variaciones.length > 0) {
    selectedProducto.value = producto;
    selectedVariacion.value = null;
    showVariableModal.value = true;
  } else {
    addToCartDirect(producto);
  }
};

// ── Números de serie ──
// Producto del catálogo (los items de Taller/cotización traen un objeto parcial)
const productoReal = (producto: any) =>
  productos.value.find((p: any) => p.id === producto.id) || producto;

// Series que todavía no están en otra línea del carrito
const seriesLibres = (producto: any, variante: string | null, exceptoIndex = -1): string[] => {
  const usadas = new Set([
    ...cart.value.filter((_, i) => i !== exceptoIndex).map(it => it.serie),
    ...ventasEnEspera.value.flatMap(v => v.cart.map((it: any) => it.serie)), // apartadas en cuentas en espera
  ].filter(Boolean));
  return seriesDisponibles(productoReal(producto), variante).filter(s => !usadas.has(s));
};

const opcionesSerie = (item: any, index: number): string[] =>
  Array.from(new Set([item.serie, ...seriesLibres(item.producto, item.variacionSeleccionada?.valor || null, index)]));

const manejaSeries = (producto: any, variante: string | null) =>
  seriesDisponibles(productoReal(producto), variante).length > 0;

// Cada bicicleta con serie va en su propia línea, con su número de serie
const agregarConSerie = (producto: any, variacion: any, serie?: string | null): boolean => {
  const libres = seriesLibres(producto, variacion?.valor || null);
  const elegida = serie ? (libres.includes(serie) ? serie : null) : libres[0];
  if (!elegida) {
    playBeep(false);
    showToast(serie ? `⚠️ La serie ${serie} ya está en la cuenta` : `⚠️ No quedan números de serie disponibles de "${producto.nombre}"`);
    return false;
  }
  cart.value.push({ producto, cantidad: 1, variacionSeleccionada: variacion || null, serie: elegida });
  return true;
};

// ── Add to cart without variables ──
const addToCartDirect = (producto: any, serie?: string | null): boolean => {
  if (isOutOfStock(producto)) {
    playBeep(false);
    showToast(`⚠️ Producto sin existencias`);
    return false;
  }

  if (!producto.es_servicio && manejaSeries(producto, null)) {
    return agregarConSerie(producto, null, serie);
  }

  const existing = cart.value.find(
    item => item.producto.id === producto.id && !item.variacionSeleccionada
  );
  
  const currentStock = Number(producto.stock) || 0;
  if (!producto.es_servicio && existing && existing.cantidad >= currentStock) {
    playBeep(false);
    showToast(`⚠️ Límite de existencias alcanzado (${currentStock} disponibles)`);
    return false;
  }

  if (existing) {
    existing.cantidad++;
  } else {
    cart.value.push({ producto, cantidad: 1, variacionSeleccionada: null });
  }
  return true;
};

const addVariationToCart = (producto: any, variacion: any, serie?: string | null): boolean => {
  const varStock = Number(variacion.stock) || 0;
  if (!producto.es_servicio && varStock <= 0) {
    playBeep(false);
    showToast(`⚠️ Variación agotada: "${producto.nombre} - ${variacion.valor}"`);
    return false;
  }

  if (!producto.es_servicio && manejaSeries(producto, variacion.valor)) {
    return agregarConSerie(producto, variacion, serie);
  }

  const existing = cart.value.find(
    item => item.producto.id === producto.id && item.variacionSeleccionada?.id === variacion.id
  );

  if (!producto.es_servicio && existing && existing.cantidad >= varStock) {
    playBeep(false);
    showToast(`⚠️ Límite de existencias alcanzado para ${variacion.valor} (${varStock} disponibles)`);
    return false;
  }

  if (existing) {
    existing.cantidad++;
  } else {
    cart.value.push({
      producto,
      cantidad: 1,
      variacionSeleccionada: variacion
    });
  }
  return true;
};

// ── Modal: confirm ──
const confirmAddToCart = () => {
  if (!selectedVariacion.value || !selectedProducto.value) return;
  const ok = addVariationToCart(selectedProducto.value, selectedVariacion.value);
  if (ok) {
    closeVariableModal();
  }
};

const closeVariableModal = () => {
  showVariableModal.value = false;
  selectedProducto.value = null;
  selectedVariacion.value = null;
};

// ── Cart Operations ──
const updateQty = (index: number, delta: number) => {
  const item = cart.value[index];
  if (!item) return;

  if (delta > 0 && item.serie) {
    // Otra unidad = otra bicicleta con su propia serie
    agregarConSerie(item.producto, item.variacionSeleccionada, null);
    return;
  }

  if (delta > 0 && !item.producto.es_servicio) {
    // Los items que vienen de Taller traen un objeto parcial: buscamos el producto real del catálogo
    const real = productos.value.find((p: any) => p.id === item.producto.id);
    if (real && !real.es_servicio) {
      const realVar = item.variacionSeleccionada
        ? (real.variaciones || []).find((v: any) => v.id === item.variacionSeleccionada.id)
        : null;
      const maxStock = item.variacionSeleccionada
        ? (Number((realVar || item.variacionSeleccionada).stock) || 0)
        : (Number(real.stock) || 0);

      if (item.cantidad + delta > maxStock) {
        playBeep(false);
        showToast(`⚠️ Solo hay ${maxStock} pzas disponibles en stock`);
        return;
      }
    }
  }

  item.cantidad += delta;
  if (item.cantidad <= 0) {
    cart.value.splice(index, 1);
  }
};

const clearCart = () => {
  if (cart.value.length === 0) return;
  showClearModal.value = true;
};

const confirmClearCart = () => {
  cart.value = [];
  showClearModal.value = false;
  cotizacionActual.value = null;
  prefilledClientInfo.value = { nombre: '', telefono: '' };
};

// SKU de la línea: el de la variante si tiene, si no el del producto
const skuDe = (item: any): string | null => {
  const real = productoReal(item.producto);
  if (item.variacionSeleccionada) {
    const v = (real.variaciones || []).find((v: any) => v.id === item.variacionSeleccionada.id || v.valor === item.variacionSeleccionada.valor);
    if (v?.sku) return v.sku;
  }
  return real.sku || null;
};

const calcItemTotal = (item: any) => {
  const base = item.variacionSeleccionada ? (parseFloat(item.variacionSeleccionada.precio) || 0) : (parseFloat(item.producto.precio) || 0);
  return base * item.cantidad;
};

const subtotal = computed(() => {
  return cart.value.reduce((sum, item) => sum + calcItemTotal(item), 0);
});

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  }).format(value);
};

// ── Autocomplete Clientes ────────────────────────────────────────────────────
const clienteSugerencias = ref<any[]>([]);
const mostrarSugerencias = ref(false);
let buscarTimeout: any = null;

const buscarClientes = () => {
  mostrarSugerencias.value = true;
  clearTimeout(buscarTimeout);
  const q = paymentData.value.nombre?.trim();
  if (!q) { clienteSugerencias.value = []; return; }
  buscarTimeout = setTimeout(async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || '';
      const res = await fetch(`${API_URL}/api/clientes/buscar?q=${encodeURIComponent(q)}`);
      if (res.ok) clienteSugerencias.value = await res.json();
    } catch (e) { console.error(e); }
  }, 220);
};

// Cliente elegido del autocompletado; se envía su id para ligar la venta a ese cliente
const clienteSeleccionado = ref<{ id: number; nombre: string } | null>(null);

const seleccionarCliente = (c: any) => {
  clienteSeleccionado.value = { id: c.id, nombre: c.nombre };
  paymentData.value.nombre = c.nombre;
  if (c.telefono) paymentData.value.telefono = c.telefono;
  clienteSugerencias.value = [];
  mostrarSugerencias.value = false;
};

const cerrarSugerencias = () => {
  setTimeout(() => { mostrarSugerencias.value = false; }, 150);
};

// ── Payment Modal Logic ──
const openPaymentModal = () => {
  if (cart.value.length === 0) return;
  paymentData.value = {
    ...pagoVacio(),
    nombre: prefilledClientInfo.value.nombre || '',
    telefono: prefilledClientInfo.value.telefono || '',
  };
  showPaymentModal.value = true;
};

const closePaymentModal = () => {
  showPaymentModal.value = false;
};

const processPayment = async () => {
  if (!pagoValido.value) return;
  isProcessingPayment.value = true;
  
  const method = paymentMethods.find(m => m.value === paymentData.value.method);
  const pagos = desglosePagos();
  const metodoLabel = pagos.length > 1 ? `Mixto (${pagos.map(p => p.metodo).join(' + ')})` : (pagos[0]?.metodo || method?.label || 'Efectivo');
  const recibido = efectivoACobrar.value > 0 ? recibidoNum.value : null;
  const cambio = efectivoACobrar.value > 0 ? cambioCalculado.value : null;
  
  try {
    const orderItems = cart.value.map(item => ({
      nombre: item.producto.nombre,
      variante: item.variacionSeleccionada?.valor || null,
      cantidad: item.cantidad,
      precio: item.variacionSeleccionada ? item.variacionSeleccionada.precio : item.producto.precio,
      imagen: item.producto.imagen_url || null,
      sku: skuDe(item),
      serie: item.serie || null,
    }));

    const finalTotal = subtotal.value;

    const nombreCliente = paymentData.value.nombre?.trim() || "Mostrador";
    const sel = clienteSeleccionado.value;
    const payload = {
      // Solo se manda el id si el nombre no se editó después de elegir al cliente
      cliente_id: sel && sel.nombre.trim().toLowerCase() === nombreCliente.toLowerCase() ? sel.id : null,
      nombre: nombreCliente,
      correo: null, // el POS no captura correo; el backend liga por cliente_id o nombre
      telefono: paymentData.value.telefono?.trim() || null,
      ciudad: "Local",
      domicilio: "Tienda Física",
      estado: "Completado",
      envio: 0,
      total: finalTotal,
      metodo_pago: metodoLabel,
      pagos,
      recibido,
      cambio,
      canal_venta: "POS",
      items: orderItems
    };

    const API_URL = import.meta.env.VITE_API_URL || '';
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token.value) {
      headers['Authorization'] = `Bearer ${token.value}`;
    }

    const res = await fetch(`${API_URL}/api/pedidos`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || 'Error al registrar pedido');
    }
    
    const savedOrder = await res.json();

    // Si la venta viene de una cotización guardada, marcarla como cobrada (issue #22)
    if (cotizacionActual.value) {
      fetch(`${API_BASE}/api/cotizaciones/${cotizacionActual.value.id}/cobrar`, {
        method: 'PUT', headers: apiHeaders(), body: JSON.stringify({ pedido_id: savedOrder.id }),
      }).catch(e => console.error('No se pudo marcar la cotización como cobrada', e));
    }

    const clientName = paymentData.value.nombre?.trim() || 'Público General';
    confirmedOrder.value = {
      orderNum: savedOrder.orden,
      methodLabel: metodoLabel,
      pagos,
      recibido,
      cambio,
      total: finalTotal,
      subtotal: subtotal.value,
      cliente: clientName !== 'Mostrador' ? clientName : 'Público General',
      fecha: new Date().toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }),
      items: cart.value.map((item) => {
        const unitario = item.variacionSeleccionada
          ? parseFloat(item.variacionSeleccionada.precio) || 0
          : parseFloat(item.producto.precio) || 0;
        return {
          nombre: item.producto.nombre,
          variante: item.variacionSeleccionada ? item.variacionSeleccionada.valor : undefined,
          sku: skuDe(item) || undefined,
          serie: item.serie || undefined,
          cantidad: item.cantidad,
          precio: unitario,
          subtotal: unitario * item.cantidad,
        };
      }),
    };
    showPaymentModal.value = false;
    showConfirmationModal.value = true;
    // Ya se cobró: que no reaparezca si se recarga antes de tocar "Nueva Venta"
    localStorage.removeItem('sansah_pos_cuenta_actual');
  } catch (err: any) {
    console.error(err);
    alert(err.message || 'Ocurrió un error al procesar el pago.');
  } finally {
    isProcessingPayment.value = false;
  }
};

// ── Cotizaciones guardadas (issue #22) ──────────────────────────────────
type CotizacionItem = { id: any; nombre: string; variante: string | null; variacion_id: any; precio: number; cantidad: number; imagen: string | null; es_servicio: boolean };
const cotizacionActual = ref<{ id: number; folio: string; nombre: string | null; telefono: string | null } | null>(null);

// ── Cuentas en espera ──
// Permite pausar la cuenta de un cliente, cobrarle a otro y retomarla después.
// Se guardan en este navegador (sobreviven a recargar la página).
interface VentaEnEspera {
  id: number;
  nombre: string;
  creada: string;
  cart: any[];
  cliente: { nombre: string; telefono: string };
  cotizacion: typeof cotizacionActual.value;
  orderNum: number;
}
const ESPERA_KEY = 'sansah_pos_en_espera';
const leerEspera = (): VentaEnEspera[] => {
  try { return JSON.parse(localStorage.getItem(ESPERA_KEY) || '[]'); } catch { return []; }
};
const ventasEnEspera = ref<VentaEnEspera[]>(leerEspera());
watch(ventasEnEspera, (v) => localStorage.setItem(ESPERA_KEY, JSON.stringify(v)), { deep: true });

const showEsperaModal = ref(false);
const nombreEspera = ref('');

const totalDe = (items: any[]) => items.reduce((sum, item) => sum + calcItemTotal(item), 0);

const abrirEspera = () => {
  nombreEspera.value = prefilledClientInfo.value.nombre || cotizacionActual.value?.nombre || '';
  showEsperaModal.value = true;
};

// Guarda la cuenta actual en espera y deja el POS listo para otro cliente
const guardarCuentaActual = (nombre?: string) => {
  if (cart.value.length === 0) return;
  const hora = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  ventasEnEspera.value.push({
    id: Date.now(),
    nombre: (nombre || '').trim() || prefilledClientInfo.value.nombre || cotizacionActual.value?.nombre || `Cuenta de las ${hora}`,
    creada: new Date().toISOString(),
    cart: cart.value,
    cliente: { ...prefilledClientInfo.value },
    cotizacion: cotizacionActual.value,
    orderNum: currentOrderNum.value,
  });
  cart.value = [];
  cotizacionActual.value = null;
  prefilledClientInfo.value = { nombre: '', telefono: '' };
  currentOrderNum.value = Math.floor(Math.random() * 9000) + 1000;
};

const ponerEnEspera = () => {
  if (cart.value.length === 0) return;
  guardarCuentaActual(nombreEspera.value);
  nombreEspera.value = '';
  showEsperaModal.value = false;
  showToast('⏸ Cuenta en espera. Ya puedes atender a otro cliente.');
};

const retomarEspera = (id: number) => {
  const v = ventasEnEspera.value.find(x => x.id === id);
  if (!v) return;
  // Si hay una cuenta abierta, no se pierde: pasa a espera
  if (cart.value.length) guardarCuentaActual();
  ventasEnEspera.value = ventasEnEspera.value.filter(x => x.id !== id);
  // Usar los datos de producto actuales (precio, stock, series)
  cart.value = v.cart.map((item: any) => ({ ...item, producto: productoReal(item.producto) }));
  prefilledClientInfo.value = { ...v.cliente };
  cotizacionActual.value = v.cotizacion;
  currentOrderNum.value = v.orderNum;
  showEsperaModal.value = false;
  showToast(`▶ Retomada: ${v.nombre}`);
};

// La cuenta abierta también se guarda en este navegador para no perderla al recargar
const CUENTA_KEY = 'sansah_pos_cuenta_actual';
const restaurarCuentaActual = () => {
  try {
    const c = JSON.parse(localStorage.getItem(CUENTA_KEY) || 'null');
    if (!c || !Array.isArray(c.cart) || c.cart.length === 0) return;
    cart.value = c.cart;
    prefilledClientInfo.value = c.cliente || { nombre: '', telefono: '' };
    cotizacionActual.value = c.cotizacion || null;
    if (c.orderNum) currentOrderNum.value = c.orderNum;
  } catch { /* cuenta guardada inválida: se ignora */ }
};
watch([cart, prefilledClientInfo, cotizacionActual, currentOrderNum], () => {
  if (cart.value.length === 0) { localStorage.removeItem(CUENTA_KEY); return; }
  localStorage.setItem(CUENTA_KEY, JSON.stringify({
    cart: cart.value, cliente: prefilledClientInfo.value, cotizacion: cotizacionActual.value, orderNum: currentOrderNum.value,
  }));
}, { deep: true });

const descartarEspera = (id: number) => {
  const v = ventasEnEspera.value.find(x => x.id === id);
  if (!v || !window.confirm(`¿Descartar la cuenta "${v.nombre}"? Se borran sus productos.`)) return;
  ventasEnEspera.value = ventasEnEspera.value.filter(x => x.id !== id);
};
const showCotizacionesModal = ref(false);
const cotizaciones = ref<any[]>([]);
const cotizacionesQuery = ref('');
const cargandoCotizaciones = ref(false);
let cotizacionesTimeout: any = null;

const apiHeaders = () => {
  const h: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token.value) h['Authorization'] = `Bearer ${token.value}`;
  return h;
};
const API_BASE = import.meta.env.VITE_API_URL || '';

const cartToCotizacionItems = (): CotizacionItem[] => cart.value.map(item => ({
  id: item.producto.id,
  nombre: item.producto.nombre,
  variante: item.variacionSeleccionada?.valor || null,
  variacion_id: item.variacionSeleccionada?.id ?? null,
  precio: parseFloat(item.variacionSeleccionada ? item.variacionSeleccionada.precio : item.producto.precio) || 0,
  cantidad: item.cantidad,
  imagen: item.producto.imagen_url || null,
  es_servicio: !!item.producto.es_servicio,
}));

const fetchCotizaciones = async () => {
  cargandoCotizaciones.value = true;
  try {
    const q = encodeURIComponent(cotizacionesQuery.value.trim());
    const res = await fetch(`${API_BASE}/api/cotizaciones?q=${q}`, { headers: apiHeaders() });
    cotizaciones.value = res.ok ? await res.json() : [];
  } catch (e) {
    console.error('Error al cargar cotizaciones', e);
    cotizaciones.value = [];
  } finally {
    cargandoCotizaciones.value = false;
  }
};

const abrirCotizaciones = () => {
  showCotizacionesModal.value = true;
  fetchCotizaciones();
};

const buscarCotizaciones = () => {
  clearTimeout(cotizacionesTimeout);
  cotizacionesTimeout = setTimeout(fetchCotizaciones, 300);
};

// Carga la cotización en el carrito para editarla o cobrarla
const cargarCotizacion = (c: any) => {
  cart.value = (c.items as CotizacionItem[]).map(it => ({
    producto: { id: it.id, nombre: it.nombre, precio: it.precio, imagen_url: it.imagen || '', es_servicio: it.es_servicio },
    cantidad: it.cantidad,
    variacionSeleccionada: it.variante ? { id: it.variacion_id, valor: it.variante, precio: it.precio } : null,
  }));
  cotizacionActual.value = { id: c.id, folio: c.folio, nombre: c.nombre, telefono: c.telefono };
  prefilledClientInfo.value = { nombre: c.nombre || '', telefono: c.telefono || '' };
  showCotizacionesModal.value = false;
  showToast(`Cotización ${c.folio} cargada`);
};

const descargarPdfCotizacion = (c: any) => {
  buildQuotePdf(c.folio, c.nombre, c.telefono, c.items, new Date(c.created_at));
};

// Guarda (o actualiza) la cotización del carrito y descarga su PDF
const generateQuote = async () => {
  if (cart.value.length === 0) return;

  const nombreDefault = cotizacionActual.value?.nombre || prefilledClientInfo.value.nombre || '';
  const nombre = window.prompt('Nombre del cliente para la cotización (opcional):', nombreDefault);
  if (nombre === null) return; // cancelado
  const telefono = cotizacionActual.value?.telefono || prefilledClientInfo.value.telefono || null;
  const items = cartToCotizacionItems();

  try {
    const editando = cotizacionActual.value;
    const res = await fetch(`${API_BASE}/api/cotizaciones${editando ? `/${editando.id}` : ''}`, {
      method: editando ? 'PUT' : 'POST',
      headers: apiHeaders(),
      body: JSON.stringify({ nombre, telefono, items }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'No se pudo guardar la cotización');
    }
    const saved = await res.json();
    cotizacionActual.value = { id: saved.id, folio: saved.folio, nombre: saved.nombre, telefono: saved.telefono };
    showToast(`Cotización ${saved.folio} guardada`);
    buildQuotePdf(saved.folio, saved.nombre, saved.telefono, saved.items, new Date(saved.created_at));
  } catch (e: any) {
    console.error(e);
    alert(e.message || 'No se pudo guardar la cotización');
  }
};

// ── Generador de Cotización PDF ──────────────────────────────────────────
const buildQuotePdf = (folio: string, cliente: string | null, telefono: string | null, items: CotizacionItem[], fecha: Date) => {
  const doc = new jsPDF();
  const pageW = doc.internal.pageSize.getWidth();

  // Header negro con logo
  doc.setFillColor(...SANSAH_COLORS.negro);
  doc.rect(0, 0, pageW, 30, 'F');
  doc.addImage(SANSAH_LOGO_B64, 'PNG', 10, 4, 52, 22);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Cotización', pageW - 14, 14, { align: 'right' });
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Folio: ${folio}`, pageW - 14, 22, { align: 'right' });

  // Sub-info
  doc.setTextColor(...SANSAH_COLORS.negro);
  doc.setFontSize(9);
  doc.text(`Fecha: ${fecha.toLocaleDateString('es-MX')}`, 14, 40);
  if (cliente) doc.text(`Cliente: ${cliente}${telefono ? ` · Tel. ${telefono}` : ''}`, 14, 45);
  doc.text('Esta cotización no representa una venta confirmada.', 14, 50);

  // Línea naranja
  doc.setDrawColor(...SANSAH_COLORS.naranja);
  doc.setLineWidth(1);
  doc.line(14, 53, pageW - 14, 53);

  // Tabla de productos
  const rows = items.map(item => [
    item.nombre + (item.variante ? `\n  ${item.variante}` : ''),
    String(item.cantidad),
    formatCurrency(item.precio),
    formatCurrency(item.precio * item.cantidad)
  ]);

  autoTable(doc, {
    head: [['Producto', 'Cant.', 'Precio Unitario', 'Subtotal']],
    body: rows,
    startY: 58,
    theme: 'grid',
    headStyles: {
      fillColor: SANSAH_COLORS.naranja,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 10
    },
    styles: { fontSize: 9, cellPadding: 3 },
    alternateRowStyles: { fillColor: SANSAH_COLORS.grisClaro },
    columnStyles: {
      1: { halign: 'center' },
      2: { halign: 'right' },
      3: { halign: 'right', fontStyle: 'bold' }
    }
  });

  // Totales al final
  const finalY = (doc as any).lastAutoTable.finalY + 8;
  const total = items.reduce((s, it) => s + it.precio * it.cantidad, 0);

  // Total box naranja
  doc.setFillColor(...SANSAH_COLORS.naranja);
  doc.roundedRect(pageW - 68, finalY, 54, 12, 3, 3, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('TOTAL:', pageW - 62, finalY + 8.5);
  doc.text(formatCurrency(total), pageW - 14, finalY + 8.5, { align: 'right' });

  // Footer
  const pageH = doc.internal.pageSize.getHeight();
  doc.setFillColor(...SANSAH_COLORS.negro);
  doc.rect(0, pageH - 10, pageW, 10, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('Sansah Bikes® — Esta cotización tiene una vigencia de 7 días.', pageW / 2, pageH - 3, { align: 'center' });

  doc.save(`cotizacion_sansah_${folio}.pdf`);
};

const imprimirTicketVenta = () => {
  if (!confirmedOrder.value || confirmedOrder.value.items.length === 0) return;
  printThermalTicket({
    orderNum: confirmedOrder.value.orderNum,
    fecha: confirmedOrder.value.fecha,
    cliente: confirmedOrder.value.cliente,
    metodoPago: confirmedOrder.value.methodLabel,
    pagos: confirmedOrder.value.pagos,
    recibido: confirmedOrder.value.recibido,
    cambio: confirmedOrder.value.cambio,
    canal: 'POS / Mostrador',
    items: confirmedOrder.value.items,
    subtotal: confirmedOrder.value.subtotal,
    total: confirmedOrder.value.total,
  });
};

const closeConfirmationModal = () => {
  showConfirmationModal.value = false;
  cart.value = [];
  cotizacionActual.value = null;
  currentOrderNum.value = Math.floor(Math.random() * 9000) + 1000;
  paymentData.value = pagoVacio();
  clienteSeleccionado.value = null;
  prefilledClientInfo.value = { nombre: '', telefono: '' };
  fetchProductos();
};
</script>

<style scoped>
.animate-modal-in {
  animation: modal-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes modal-in {
  0% { opacity: 0; transform: translateY(20px) scale(0.95); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.3);
  border-radius: 20px;
}
</style>
