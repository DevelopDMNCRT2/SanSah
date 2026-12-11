<template>
  <AdminLayout>
    <div class="space-y-5 sm:space-y-6 w-full min-w-0">

      <!-- Page Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 class="text-xl font-semibold text-gray-800 dark:text-white/90">Inventario</h1>
        
        <div class="flex items-center gap-3">
          <div class="relative">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input v-model="busqueda" type="text" placeholder="Buscar por nombre, SKU, código o serie..."
              class="pl-9 pr-4 py-2 h-9 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-white/[0.03] text-sm text-gray-700 dark:text-gray-300 focus:outline-none focus:border-brand-300 focus:ring-2 focus:ring-brand-500/10 w-56" />
          </div>
          <button @click="downloadPDF" class="flex items-center justify-center gap-2 rounded-lg bg-red-500 px-3 py-2 h-9 text-sm font-medium text-white shadow-theme-xs hover:bg-red-600 transition-colors" title="Descargar PDF">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 9l2 2m0 0l2-2m-2 2v-5"/></svg>
            PDF
          </button>
          <button @click="abrirModalEtiquetas(null)" class="flex items-center justify-center gap-1.5 rounded-lg bg-[#2D5A5A] px-3 py-2 h-9 text-sm font-medium text-white shadow-theme-xs hover:bg-[#244a4a] transition-colors" title="Imprimir Etiquetas">
            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 5v14"></path>
              <path d="M8 5v14"></path>
              <path d="M12 5v14"></path>
              <path d="M17 5v14"></path>
              <path d="M21 5v14"></path>
            </svg>
            Etiquetas
          </button>
        </div>
      </div>

      <!-- Métricas de Inventario (Totales en Piezas y en $$) -->
      <div v-if="!loading" class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <!-- Total Piezas Físicas -->
        <div class="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-5 flex items-center gap-4 min-w-0">
          <div class="h-12 w-12 rounded-xl bg-brand-500/10 flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
          </div>
          <div class="min-w-0">
            <p class="text-xs font-medium text-gray-500 dark:text-gray-400 truncate">Total Piezas en Existencia</p>
            <h3 class="text-2xl font-bold text-gray-800 dark:text-white/90 truncate">{{ totalPiezasStock.toLocaleString('es-MX') }} <span class="text-xs font-normal text-gray-400">piezas</span></h3>
          </div>
        </div>

        <!-- Valor Total Inventario ($$ Precio Venta) -->
        <div class="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-5 flex items-center gap-4 min-w-0">
          <div class="h-12 w-12 rounded-xl bg-success-500/10 flex items-center justify-center text-success-600 dark:text-success-400 shrink-0">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </div>
          <div class="min-w-0">
            <p class="text-xs font-medium text-gray-500 dark:text-gray-400 truncate">Valor Total Inventario (Venta)</p>
            <h3 class="text-2xl font-bold text-success-600 dark:text-success-400 truncate">${{ valorTotalInventario.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }} <span class="text-xs font-normal text-gray-400">MXN</span></h3>
          </div>
        </div>

        <!-- Costo Total Invertido (Costo Real) -->
        <div class="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] p-5 flex items-center gap-4 min-w-0">
          <div class="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
          </div>
          <div class="min-w-0">
            <p class="text-xs font-medium text-gray-500 dark:text-gray-400 truncate">Costo Total de Inversión</p>
            <h3 class="text-2xl font-bold text-gray-800 dark:text-white/90 truncate">${{ costoTotalInventario.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }} <span class="text-xs font-normal text-gray-400">MXN</span></h3>
          </div>
        </div>
      </div>

      <!-- Card -->
      <div class="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03] overflow-hidden w-full">

        <!-- Loading state -->
        <div v-if="loading" class="flex items-center justify-center py-20">
          <svg class="animate-spin h-8 w-8 text-brand-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
          </svg>
        </div>

        <!-- Table Container con scroll horizontal interno garantizado -->
        <div v-else class="w-full overflow-x-auto custom-scrollbar">
          <table class="w-full min-w-[960px] text-left border-collapse">
            <thead>
              <tr class="border-b border-gray-200 dark:border-gray-700">
                <th class="px-4 py-3 text-left sm:px-5 w-14"><p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Img</p></th>
                <th class="px-4 py-3 text-left sm:px-5"><p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Producto</p></th>
                <th class="px-4 py-3 text-left sm:px-5"><p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Categoría</p></th>
                <th class="px-4 py-3 text-left sm:px-5"><p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Tipo</p></th>
                <th class="px-4 py-3 text-left sm:px-5"><p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Stock</p></th>
                <th class="px-4 py-3 text-left sm:px-5"><p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Costo Unit.</p></th>
                <th class="px-4 py-3 text-left sm:px-5"><p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Inversión ($$)</p></th>
                <th class="px-4 py-3 text-left sm:px-5"><p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Precio Vta.</p></th>
                <th class="px-4 py-3 text-left sm:px-5"><p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Valor Venta ($$)</p></th>
                <th class="px-4 py-3 text-left sm:px-5"><p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Estado</p></th>
                <th class="px-4 py-3 text-left sm:px-5"><p class="font-medium text-gray-500 text-theme-xs dark:text-gray-400">Acciones</p></th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100 dark:divide-gray-800">
              <tr v-for="p in productosPaginados" :key="p.id" class="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors">
                <!-- Img -->
                <td class="px-4 py-3 sm:px-5">
                  <div class="w-10 h-10 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                    <img v-if="p.imagen_url" :src="p.imagen_url" :alt="p.nombre" class="w-full h-full object-cover" />
                    <svg v-else xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="text-gray-400"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                  </div>
                </td>
                <!-- Nombre -->
                <td class="px-4 py-3.5 sm:px-5 min-w-[170px]">
                  <p class="font-semibold text-gray-800 text-theme-sm dark:text-white/90">{{ p.nombre }}</p>
                  <p class="text-xs text-gray-400 dark:text-gray-500 mt-0.5 font-mono">
                    <span v-if="p.sku" class="text-gray-600 dark:text-gray-300">SKU {{ p.sku }} · </span>{{ p.slug }}
                  </p>
                  <p v-if="p.series && p.series.length" class="text-[11px] text-brand-600 dark:text-brand-400 mt-0.5">{{ p.series.length }} serie(s) disponible(s)</p>
                </td>
                <!-- Categoría -->
                <td class="px-4 py-3.5 sm:px-5">
                  <span class="text-theme-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-md">
                    {{ p.tienda || 'General' }}
                  </span>
                </td>
                <!-- Tipo -->
                <td class="px-4 py-3.5 sm:px-5">
                  <span :class="p.es_variable ? 'bg-blue-light-50 text-blue-light-700 dark:bg-blue-light-500/15 dark:text-blue-light-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'"
                    class="rounded-full px-2.5 py-0.5 text-theme-xs font-medium">
                    {{ p.es_variable ? 'Variable' : 'Simple' }}
                  </span>
                </td>
                <!-- Stock -->
                <td class="px-4 py-3.5 sm:px-5 whitespace-nowrap">
                  <span
                    v-if="!p.es_variable"
                    :class="(p.stock ?? 0) > 10 ? 'text-success-600 dark:text-success-500' : (p.stock ?? 0) > 0 ? 'text-warning-600 dark:text-warning-400' : 'text-error-500'"
                    class="text-theme-sm font-medium"
                  >
                    {{ (p.stock ?? 0) > 0 ? `${p.stock} pzas` : 'Sin stock' }}
                  </span>
                  <div v-else class="text-theme-sm font-medium text-blue-light-600 dark:text-blue-light-400 flex flex-col">
                    <span>{{ getProductStock(p) }} pzas</span>
                    <span class="text-xs text-gray-400 font-normal">({{ (p.variaciones && p.variaciones.length > 0) ? `${p.variaciones.length} var.` : '—' }})</span>
                  </div>
                </td>
                <!-- Costo Unitario -->
                <td class="px-4 py-3.5 sm:px-5 text-theme-sm font-medium text-gray-600 dark:text-gray-400 whitespace-nowrap">
                  {{ getProductCostDisplay(p) }}
                </td>
                <!-- Total Invertido ($$) -->
                <td class="px-4 py-3.5 sm:px-5 text-theme-sm font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap">
                  ${{ getProductTotalCost(p).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                </td>
                <!-- Precio Venta -->
                <td class="px-4 py-3.5 sm:px-5 text-theme-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
                  {{ getProductPriceDisplay(p) }}
                </td>
                <!-- Valor Total ($$) -->
                <td class="px-4 py-3.5 sm:px-5 text-theme-sm font-bold text-success-600 dark:text-success-400 whitespace-nowrap">
                  ${{ getProductTotalValue(p).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                </td>
                <!-- Estado -->
                <td class="px-4 py-3.5 sm:px-5">
                  <span :class="p.es_publico ? 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'"
                    class="rounded-full px-2.5 py-0.5 text-theme-xs font-medium">
                    {{ p.es_publico ? 'Publicado' : 'Borrador' }}
                  </span>
                </td>
                <!-- Acciones -->
                <td class="px-4 py-3.5 sm:px-5">
                  <button
                    @click="abrirModalEtiquetas(p)"
                    title="Imprimir etiquetas"
                    class="flex items-center justify-center w-8 h-8 rounded-lg text-gray-500 hover:bg-brand-50 hover:text-brand-600 dark:text-gray-400 dark:hover:bg-brand-500/10 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M3 5v14"></path>
                      <path d="M8 5v14"></path>
                      <path d="M12 5v14"></path>
                      <path d="M17 5v14"></path>
                      <path d="M21 5v14"></path>
                    </svg>
                  </button>
                </td>
              </tr>

              <tr v-if="productosFiltrados.length === 0 && !loading">
                <td colspan="11" class="px-4 py-16 text-center">
                  <svg class="mx-auto mb-3 text-gray-300 dark:text-gray-600" xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                  <p class="text-sm text-gray-400 dark:text-gray-500">No hay productos aún.</p>
                </td>
              </tr>
            </tbody>
            <tfoot v-if="productosFiltrados.length > 0">
              <tr class="bg-gray-50/80 dark:bg-white/[0.03] border-t-2 border-gray-200 dark:border-gray-700 font-semibold text-theme-xs">
                <td colspan="4" class="px-4 py-3.5 sm:px-5 text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Total ({{ productosFiltrados.length }} productos)
                </td>
                <td class="px-4 py-3.5 sm:px-5 text-brand-600 dark:text-brand-400 font-bold whitespace-nowrap">
                  {{ totalPiezasStock.toLocaleString('es-MX') }} pzas
                </td>
                <td class="px-4 py-3.5 sm:px-5 text-gray-400">—</td>
                <td class="px-4 py-3.5 sm:px-5 text-blue-600 dark:text-blue-400 font-bold whitespace-nowrap">
                  ${{ costoTotalInventario.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                </td>
                <td class="px-4 py-3.5 sm:px-5 text-gray-400">—</td>
                <td class="px-4 py-3.5 sm:px-5 text-success-600 dark:text-success-400 font-bold whitespace-nowrap">
                  ${{ valorTotalInventario.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
                </td>
                <td colspan="2"></td>
              </tr>
            </tfoot>
          </table>
        </div>

        <!-- Paginación a 20 entradas -->
        <div v-if="!loading && productosFiltrados.length > 0" class="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-4 border-t border-gray-100 dark:border-gray-800">
          <p class="text-sm text-gray-500 dark:text-gray-400">
            Mostrando {{ desde + 1 }}–{{ Math.min(desde + porPagina, productosFiltrados.length) }} de {{ productosFiltrados.length }} productos
          </p>
          <div v-if="totalPaginas > 1" class="flex items-center gap-1">
            <button
              @click="pagina--"
              :disabled="pagina === 1"
              class="flex items-center justify-center w-8 h-8 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title="Página anterior"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <template v-for="(p, idx) in paginasVisibles" :key="idx">
              <span v-if="p === '...'" class="px-2 text-gray-400 text-sm">...</span>
              <button
                v-else
                @click="pagina = p"
                :class="[
                  'flex items-center justify-center w-8 h-8 rounded-lg text-sm font-medium transition-colors',
                  p === pagina
                    ? 'bg-brand-500 text-white'
                    : 'border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                ]"
              >{{ p }}</button>
            </template>
            <button
              @click="pagina++"
              :disabled="pagina === totalPaginas"
              class="flex items-center justify-center w-8 h-8 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              title="Página siguiente"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>
        </div>
      </div>

    </div>

    <!-- ═══ Modal: Entrada de Stock ════════════════════════════════════════ -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showStockModal" class="fixed inset-0 z-[999999] bg-black/40 backdrop-blur-md flex items-center justify-center p-4" @click.self="cerrarModal">
          <div class="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-gray-800 animate-modal-in z-10">

            <!-- Header -->
            <div class="flex items-start justify-between p-6 border-b border-gray-100 dark:border-gray-800">
              <div>
                <h2 class="text-lg font-bold text-gray-900 dark:text-white">Entrada de Inventario</h2>
                <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5 truncate max-w-[280px]">{{ productoActivo?.nombre }}</p>
              </div>
              <button @click="cerrarModal" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors mt-0.5">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </div>

            <!-- Stock actual -->
            <div class="px-6 pt-4">
              <div class="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                <div class="flex items-center justify-center w-10 h-10 rounded-lg bg-brand-50 dark:bg-brand-500/10">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-brand-500"><path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
                </div>
                <div>
                  <p class="text-xs text-gray-500 dark:text-gray-400 font-medium">Stock actual</p>
                  <p class="text-xl font-black text-gray-900 dark:text-white">{{ productoActivo?.stock || 0 }} <span class="text-sm font-normal text-gray-400">unidades</span></p>
                </div>
                <div v-if="(stockForm.cantidad ?? 0) > 0" class="ml-auto text-right">
                  <p class="text-xs text-gray-400">Nuevo total</p>
                  <p class="text-xl font-black text-success-600 dark:text-success-500">{{ (productoActivo?.stock || 0) + (stockForm.cantidad || 0) }}</p>
                </div>
              </div>
            </div>

            <!-- Form -->
            <div class="p-6 space-y-4">
              <!-- Referencia -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Referencia
                  <span class="font-normal text-gray-400 ml-1">(Folio, factura o ticket)</span>
                </label>
                <input
                  v-model="stockForm.referencia"
                  type="text"
                  placeholder="Ej. FAC-2024-001, TICKET-452..."
                  class="w-full h-10 rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent px-4 text-sm text-gray-900 dark:text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <div class="grid grid-cols-2 gap-4">
                <!-- Unidades -->
                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Unidades a ingresar <span class="text-error-500">*</span>
                  </label>
                  <input
                    v-model.number="stockForm.cantidad"
                    type="number"
                    min="1"
                    placeholder="0"
                    class="w-full h-10 rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent px-4 text-sm text-gray-900 dark:text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  />
                </div>

                <!-- Costo TOTAL (input) -->
                <div>
                  <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    Costo total
                  </label>
                  <div class="relative">
                    <span class="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium">$</span>
                    <input
                      v-model.number="stockForm.costo_total"
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      class="w-full h-10 rounded-xl border border-gray-300 dark:border-gray-700 bg-transparent pl-7 pr-4 text-sm text-gray-900 dark:text-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    />
                  </div>
                </div>
              </div>

              <!-- Forma de pago -->
              <div>
                <label class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  Forma de pago
                </label>
                <div class="grid grid-cols-3 gap-2">
                  <button @click="stockForm.forma_pago = 'Efectivo'"
                    :class="stockForm.forma_pago === 'Efectivo' ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'"
                    class="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl border-2 transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>
                    <span class="text-xs font-semibold">Efectivo</span>
                  </button>
                  <button @click="stockForm.forma_pago = 'Tarjeta'"
                    :class="stockForm.forma_pago === 'Tarjeta' ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'"
                    class="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl border-2 transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>
                    <span class="text-xs font-semibold">Tarjeta</span>
                  </button>
                  <button @click="stockForm.forma_pago = 'Transferencia'"
                    :class="stockForm.forma_pago === 'Transferencia' ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'"
                    class="flex flex-col items-center justify-center gap-1.5 p-2 rounded-xl border-2 transition-all">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2.1l4 4-4 4"/><path d="M3 12.2v-2a4 4 0 0 1 4-4h13.8"/><path d="M7 21.9l-4-4 4-4"/><path d="M21 11.8v2a4 4 0 0 1-4 4H3.2"/></svg>
                    <span class="text-xs font-semibold">Transf.</span>
                  </button>
                </div>
              </div>

              <!-- Costo Unitario calculado -->
              <div class="flex items-center justify-between p-4 rounded-xl border-2 border-dashed"
                :class="costoUnitario > 0 ? 'border-brand-200 dark:border-brand-500/30 bg-brand-50/50 dark:bg-brand-500/5' : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50'">
                <div>
                  <p class="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Costo Unitario</p>
                  <p class="text-xs text-gray-400 mt-0.5">${{ Number(stockForm.costo_total || 0).toFixed(2) }} ÷ {{ stockForm.cantidad || 0 }} ud.</p>
                </div>
                <p class="text-2xl font-black" :class="costoUnitario > 0 ? 'text-brand-600 dark:text-brand-400' : 'text-gray-300 dark:text-gray-600'">
                  ${{ costoUnitario.toFixed(2) }}
                </p>
              </div>

              <!-- Error -->
              <p v-if="stockError" class="text-sm text-error-500 text-center">{{ stockError }}</p>
            </div>

            <!-- Footer -->
            <div class="flex items-center gap-3 px-6 pb-6">
              <button @click="cerrarModal" class="flex-1 h-10 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-semibold text-sm hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                Cancelar
              </button>
              <button
                @click="guardarEntrada"
                :disabled="guardandoStock || !stockForm.cantidad || stockForm.cantidad <= 0"
                class="flex-1 h-10 rounded-xl bg-brand-500 text-white font-bold text-sm hover:bg-brand-600 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <svg v-if="guardandoStock" class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                </svg>
                <svg v-else xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                {{ guardandoStock ? 'Guardando...' : 'Registrar Entrada' }}
              </button>
            </div>

          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Modal Impresión de Etiquetas -->
    <EtiquetasModal
      :show="showEtiquetasModal"
      :productos="productos"
      :initial-producto="productoParaEtiquetas"
      @close="showEtiquetasModal = false"
    />

  </AdminLayout>
</template>

<script setup>
import { productMatches } from '@/utils/productSearch';
import { ref, computed, watch, onMounted } from 'vue';
import axios from 'axios';
import AdminLayout from '@/components/layout/AdminLayout.vue';
import EtiquetasModal from '@/components/inventario/EtiquetasModal.vue';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { SANSAH_LOGO_B64, SANSAH_COLORS } from '@/utils/pdfBrand';

const busqueda  = ref('');
const loading   = ref(true);
const productos = ref([]);
const showEtiquetasModal = ref(false);
const productoParaEtiquetas = ref(null);

// Paginación a 20 entradas
const pagina    = ref(1);
const porPagina = 20;

watch(busqueda, () => {
  pagina.value = 1;
});

const abrirModalEtiquetas = (p = null) => {
  productoParaEtiquetas.value = p;
  showEtiquetasModal.value = true;
};

const fetchProductos = async () => {
  loading.value = true;
  try {
    const res = await axios.get((import.meta.env.VITE_API_URL || '') + '/api/products');
    productos.value = res.data;
  } catch (err) {
    console.error('Error fetching data:', err);
  } finally {
    loading.value = false;
  }
};

onMounted(fetchProductos);

const productosFiltrados = computed(() => {
  let lista = productos.value;
  if (busqueda.value) {
    lista = lista.filter(p => productMatches(p, busqueda.value));
  }
  return lista;
});

const totalPaginas = computed(() => Math.max(1, Math.ceil(productosFiltrados.value.length / porPagina)));
const desde = computed(() => (pagina.value - 1) * porPagina);
const productosPaginados = computed(() => productosFiltrados.value.slice(desde.value, desde.value + porPagina));

const paginasVisibles = computed(() => {
  const total = totalPaginas.value;
  const cur = pagina.value;
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = new Set([1, total, cur]);
  if (cur - 1 > 1) pages.add(cur - 1);
  if (cur - 2 > 1) pages.add(cur - 2);
  if (cur + 1 < total) pages.add(cur + 1);
  if (cur + 2 < total) pages.add(cur + 2);

  const sorted = Array.from(pages).sort((a, b) => a - b);
  const result = [];
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
      result.push('...');
    }
    result.push(sorted[i]);
  }
  return result;
});

const getProductStock = (p) => {
  if (p.es_variable) {
    return (p.variaciones || []).reduce((acc, v) => acc + (Number(v.stock) || 0), 0);
  }
  return Number(p.stock) || 0;
};

const getProductPriceDisplay = (p) => {
  if (p.es_variable) {
    const prices = (p.variaciones || []).map(v => Number(v.precio) || 0).filter(pr => pr > 0);
    if (prices.length === 0) return p.precio ? `$${Number(p.precio).toFixed(2)}` : '—';
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    return min === max ? `$${min.toFixed(2)}` : `$${min.toFixed(2)} - $${max.toFixed(2)}`;
  }
  return p.precio ? `$${Number(p.precio).toFixed(2)}` : '—';
};

const getProductCostDisplay = (p) => {
  if (p.es_variable) {
    const costs = (p.variaciones || []).map(v => Number(v.costo_real) || 0).filter(c => c > 0);
    if (costs.length === 0) return p.costo_real ? `$${Number(p.costo_real).toFixed(2)}` : '—';
    const min = Math.min(...costs);
    const max = Math.max(...costs);
    return min === max ? `$${min.toFixed(2)}` : `$${min.toFixed(2)} - $${max.toFixed(2)}`;
  }
  return p.costo_real ? `$${Number(p.costo_real).toFixed(2)}` : '—';
};

const getProductTotalValue = (p) => {
  if (p.es_variable) {
    return (p.variaciones || []).reduce((acc, v) => {
      const stock = Number(v.stock) || 0;
      const precio = Number(v.precio) || Number(p.precio) || 0;
      return acc + (stock * precio);
    }, 0);
  }
  return (Number(p.stock) || 0) * (Number(p.precio) || 0);
};

const getProductTotalCost = (p) => {
  if (p.es_variable) {
    return (p.variaciones || []).reduce((acc, v) => {
      const stock = Number(v.stock) || 0;
      const costo = Number(v.costo_real) || Number(p.costo_real) || 0;
      return acc + (stock * costo);
    }, 0);
  }
  return (Number(p.stock) || 0) * (Number(p.costo_real) || 0);
};

const totalPiezasStock = computed(() => {
  return productosFiltrados.value.reduce((total, p) => total + getProductStock(p), 0);
});

const valorTotalInventario = computed(() => {
  return productosFiltrados.value.reduce((total, p) => total + getProductTotalValue(p), 0);
});

const costoTotalInventario = computed(() => {
  return productosFiltrados.value.reduce((total, p) => total + getProductTotalCost(p), 0);
});

// ── Modal Entrada de Stock ──────────────────────────────────────────────────
const showStockModal  = ref(false);
const productoActivo  = ref(null);
const guardandoStock  = ref(false);
const stockError      = ref('');
const stockForm = ref({ referencia: '', cantidad: null, costo_total: null, forma_pago: 'Efectivo' });

const costoUnitario = computed(() => {
  const total = Number(stockForm.value.costo_total) || 0;
  const qty   = Number(stockForm.value.cantidad)    || 0;
  return qty > 0 ? total / qty : 0;
});

const abrirEntradaStock = (p) => {
  productoActivo.value = p;
  stockForm.value      = { referencia: '', cantidad: null, costo_total: null, forma_pago: 'Efectivo' };
  stockError.value     = '';
  showStockModal.value = true;
};

const cerrarModal = () => {
  showStockModal.value = false;
  productoActivo.value = null;
};

const guardarEntrada = async () => {
  stockError.value = '';
  if (!stockForm.value.cantidad || stockForm.value.cantidad <= 0) {
    stockError.value = 'Ingresa una cantidad válida mayor a 0.';
    return;
  }
  guardandoStock.value = true;
  try {
    const res = await axios.post(
      `${import.meta.env.VITE_API_URL || ''}/api/products/${productoActivo.value.id}/entrada-stock`,
      {
        referencia:     stockForm.value.referencia,
        cantidad:       stockForm.value.cantidad,
        costo_unitario: costoUnitario.value > 0 ? costoUnitario.value : null,
        forma_pago:     stockForm.value.forma_pago,
      }
    );
    // Actualizar stock en la lista sin recargar
    const idx = productos.value.findIndex(p => p.id === productoActivo.value.id);
    if (idx !== -1) productos.value[idx].stock = res.data.producto.stock;
    cerrarModal();
  } catch (err) {
    stockError.value = err?.response?.data?.error || 'Error al guardar la entrada.';
  } finally {
    guardandoStock.value = false;
  }
};

// ── PDF ─────────────────────────────────────────────────────────────────────
const downloadPDF = () => {
  const doc = new jsPDF();
  const pageW = doc.internal.pageSize.getWidth();

  doc.setFillColor(...SANSAH_COLORS.negro);
  doc.rect(0, 0, pageW, 28, 'F');
  doc.addImage(SANSAH_LOGO_B64, 'PNG', 10, 3, 52, 22);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Reporte de Inventario', pageW - 14, 13, { align: 'right' });
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Fecha: ${new Date().toLocaleDateString('es-MX')}`, pageW - 14, 21, { align: 'right' });

  doc.setTextColor(...SANSAH_COLORS.negro);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`Total de piezas en stock: ${totalPiezasStock.value.toLocaleString('es-MX')}`, 14, 38);
  doc.text(`Costo total invertido: $${costoTotalInventario.value.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN`, 14, 45);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Valor total de venta: $${valorTotalInventario.value.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN  |  Productos listados: ${productosFiltrados.value.length}`, 14, 52);

  doc.setDrawColor(...SANSAH_COLORS.naranja);
  doc.setLineWidth(1.2);
  doc.line(14, 55, pageW - 14, 55);

  const tableData = productosFiltrados.value.map(p => [
    p.nombre,
    p.tienda || 'General',
    String(getProductStock(p)),
    getProductCostDisplay(p),
    `$${getProductTotalCost(p).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    getProductPriceDisplay(p),
    `$${getProductTotalValue(p).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  ]);

  autoTable(doc, {
    head: [['Producto', 'Categoría', 'Stock', 'Costo Unit.', 'Total Invertido ($$)', 'Precio Vta.', 'Total Venta ($$)']],
    body: tableData,
    foot: [[
      'TOTAL GENERAL',
      `${productosFiltrados.value.length} prod.`,
      `${totalPiezasStock.value.toLocaleString('es-MX')} pzas`,
      '—',
      `$${costoTotalInventario.value.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN`,
      '—',
      `$${valorTotalInventario.value.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN`
    ]],
    footStyles: {
      fillColor: SANSAH_COLORS.negro,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8
    },
    startY: 60,
    theme: 'grid',
    headStyles: { fillColor: SANSAH_COLORS.naranja, textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 8 },
    styles: { fontSize: 7.5, cellPadding: 2 },
    alternateRowStyles: { fillColor: SANSAH_COLORS.grisClaro },
    columnStyles: { 
      2: { halign: 'right', fontStyle: 'bold' },
      3: { halign: 'right' },
      4: { halign: 'right', fontStyle: 'bold' },
      5: { halign: 'right' },
      6: { halign: 'right', fontStyle: 'bold' }
    },
    didDrawPage: (data) => {
      const pageH = doc.internal.pageSize.getHeight();
      doc.setFillColor(...SANSAH_COLORS.negro);
      doc.rect(0, pageH - 10, pageW, 10, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(7);
      doc.text('Sansah Bikes® — Documento interno', pageW / 2, pageH - 3, { align: 'center' });
    }
  });

  doc.save(`inventario_sansah_${new Date().toISOString().split('T')[0]}.pdf`);
};
</script>

<style scoped>
.animate-modal-in {
  animation: modalIn 0.2s ease-out forwards;
}
@keyframes modalIn {
  from { opacity: 0; transform: scale(0.95) translateY(8px); }
  to   { opacity: 1; transform: scale(1)   translateY(0); }
}
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to       { opacity: 0; }
</style>
