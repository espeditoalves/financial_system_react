import {
  ComposedChart,
  Bar,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

export default function CashFlowChart({ data = [] }) {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(val || 0)
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div style={{
          backgroundColor: 'var(--bg-dark)',
          border: '1px solid var(--glass-border)',
          padding: '12px',
          borderRadius: '12px',
          boxShadow: '0 8px 30px rgba(0,0,0,0.5)'
        }}>
          <p style={{ margin: '0 0 6px 0', fontWeight: 700, fontSize: '0.9rem', color: '#fff' }}>{data.label}</p>
          <p style={{ margin: '0 0 4px 0', color: '#10b981', fontWeight: 600, fontSize: '0.85rem' }}>
            Realizado (Pago): {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(data.pago)}
          </p>
          <p style={{ margin: 0, color: 'var(--primary)', fontWeight: 600, fontSize: '0.85rem' }}>
            Projetado (A Pagar): {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(data.projetado)}
          </p>
        </div>
      )
    }
    return null
  }

  return (
    <div style={{ width: '100%', height: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 20, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRealizado" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          
          <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
          
          <XAxis 
            dataKey="label" 
            stroke="var(--text-muted)" 
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 500 }} 
            tickLine={false} 
            axisLine={false} 
          />
          
          <YAxis 
            stroke="var(--text-muted)" 
            tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 500 }} 
            tickLine={false} 
            axisLine={false}
            tickFormatter={(val) => `R$ ${val}`}
          />
          
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
          
          <Legend 
            verticalAlign="top"
            height={36}
            iconType="circle"
            iconSize={8}
            wrapperStyle={{
              fontSize: '0.85rem',
              fontWeight: 600,
              color: 'var(--text-main)',
              fontFamily: 'Inter, sans-serif'
            }}
          />

          {/* Projetado (A Pagar) em Barra */}
          <Bar 
            name="Projetado (A Pagar)" 
            dataKey="projetado" 
            fill="var(--primary)" 
            radius={[6, 6, 0, 0]} 
            maxBarSize={45} 
          />

          {/* Realizado (Pago) em Área */}
          <Area 
            name="Realizado (Pago)" 
            type="monotone" 
            dataKey="pago" 
            stroke="#10b981" 
            strokeWidth={3} 
            fillOpacity={1} 
            fill="url(#colorRealizado)" 
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
