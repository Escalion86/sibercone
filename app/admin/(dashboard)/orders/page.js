'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

const statusLabels = {
  new: 'Новый',
  processing: 'В обработке',
  done: 'Выполнен',
  cancelled: 'Отменён',
}

const statusColors = {
  new: 'bg-blue-50 text-blue-700',
  processing: 'bg-yellow-50 text-yellow-700',
  done: 'bg-green-50 text-green-700',
  cancelled: 'bg-gray-100 text-gray-600',
}

const deliveryLabels = {
  cdek: 'СДЭК',
  pochta: 'Почта России',
  pickup: 'Самовывоз',
}

function formatMoney(value) {
  return `${Number(value || 0).toLocaleString('ru-RU')} ₽`
}

function formatDateTime(value) {
  return new Date(value).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch('/api/admin/orders')
        if (res.ok) {
          const data = await res.json()
          setOrders(data)
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Загрузка...</div>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Заказы</h1>
          <p className="text-sm text-gray-500 mt-1">
            Всего: {orders.length}
          </p>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <p className="text-gray-500">Заказов пока нет</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order._id}
              className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-6"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">
                    Заказ от {formatDateTime(order.createdAt)}
                  </h2>
                  <p className="text-xs text-gray-400 mt-1 break-all">
                    № {order._id}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      statusColors[order.status] ||
                      'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {statusLabels[order.status] || order.status}
                  </span>
                  <span className="text-xl font-bold text-gray-900 whitespace-nowrap">
                    {formatMoney(order.total)}
                  </span>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-gray-50 p-4 text-sm">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                    Клиент
                  </h3>
                  <p className="font-medium text-gray-900 break-words">
                    {order.customerName}
                  </p>
                  {order.phone && (
                    <a
                      href={`tel:${order.phone}`}
                      className="text-indigo-600 hover:text-indigo-700 mt-1 inline-block"
                    >
                      {order.phone}
                    </a>
                  )}
                </div>

                <div className="rounded-xl bg-gray-50 p-4 text-sm">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                    Доставка
                  </h3>
                  <p className="font-medium text-gray-900">
                    {deliveryLabels[order.deliveryMethod] ||
                      order.deliveryMethod}
                  </p>
                  {order.address && (
                    <p className="text-gray-600 mt-1 break-words">
                      {order.address}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                  Что заказано
                </h3>
                <div className="border border-gray-100 rounded-xl overflow-hidden">
                  {(order.items || []).map((item, index) => (
                    <div
                      key={`${item.productId || item.name}-${index}`}
                      className="flex items-start justify-between gap-4 px-4 py-3 text-sm border-b border-gray-100 last:border-b-0"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900 break-words">
                          {item.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatMoney(item.price)} × {item.quantity}
                        </p>
                      </div>
                      <p className="font-medium text-gray-900 whitespace-nowrap">
                        {formatMoney(Number(item.price) * Number(item.quantity))}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-4">
                <Link
                  href={`/admin/orders/${order._id}`}
                  className="inline-flex items-center px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
                >
                  Открыть заказ
                </Link>
                <span className="text-sm text-gray-500">
                  Позиций: {(order.items || []).length}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
