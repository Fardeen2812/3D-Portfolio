import { useState } from 'react'
import './CloudLab.css'

const POD_CAPACITY = 100
const TARGET_LOAD = 0.75
const MAX_PER_ZONE = 6
const BASE_TRAFFIC = 300

export default function CloudLab() {
  const [traffic, setTraffic] = useState(BASE_TRAFFIC)
  const [outage, setOutage] = useState(false)
  const [autoscale, setAutoscale] = useState(false)

  const zones = outage ? 1 : 2
  const requested = Math.ceil(traffic / (POD_CAPACITY * TARGET_LOAD))
  const replicas = autoscale ? Math.min(Math.max(2, requested), zones * MAX_PER_ZONE) : zones * 2
  const capacity = replicas * POD_CAPACITY
  const dropped = Math.max(0, traffic - capacity)
  const load = Math.min(100, Math.round(traffic / capacity * 100))
  const status = dropped ? 'Overloaded' : outage ? 'Single zone' : 'Healthy'

  function reset() {
    setTraffic(BASE_TRAFFIC)
    setOutage(false)
    setAutoscale(false)
  }

  return (
    <section className="lab" id="cloud-lab" aria-labelledby="lab-title">
      <div className="lab-console">
        <header>
          <span>Kubernetes simulation</span>
          <button onClick={reset}>Reset</button>
        </header>
        <h2 id="lab-title">Can you keep requests flowing?</h2>
        <p>Take a zone offline, then enable autoscaling to recover capacity.</p>
        <div className="lab-controls">
          <label htmlFor="traffic">Incoming traffic <strong>{traffic} req/s</strong></label>
          <input id="traffic" type="range" min="100" max="1000" step="50"
            value={traffic} onChange={(event) => setTraffic(Number(event.target.value))} />
          <div className="lab-switches">
            <button onClick={() => setOutage(!outage)}>{outage ? 'Restore zone B' : 'Fail zone B'}</button>
            <button aria-pressed={autoscale} onClick={() => setAutoscale(!autoscale)}>
              Autoscaling {autoscale ? 'on' : 'off'}
            </button>
          </div>
        </div>
        <div className="lab-router">Load balancer</div>
        <div className="lab-zones">
          {['A', 'B'].map((zone, index) => {
            const offline = outage && index === 1
            const count = outage ? (offline ? 0 : replicas) : Math.floor((replicas + 1 - index) / 2)
            return (
              <div className="lab-zone" key={zone} data-offline={offline}>
                <span>Zone {zone}</span>
                <strong>{offline ? 'Offline' : count === 1 ? '1 pod' : `${count} pods`}</strong>
                <div className="lab-pods" aria-hidden="true">
                  {Array.from({ length: MAX_PER_ZONE }, (_, i) => (
                    <div key={i} data-active={i < count}>
                      <div style={{ height: i < count ? `${load}%` : 0 }} />
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
        <div className="lab-metrics" aria-live="polite" aria-atomic="true">
          <strong data-alert={outage || dropped > 0}>{status}</strong>
          <span>{capacity} req/s capacity</span>
          <span>{dropped} req/s dropped</span>
        </div>
        <small>Each pod handles 100 requests per second. Autoscaling targets 75% load, up to six pods per zone. This simulation assumes instant scaling.</small>
      </div>
    </section>
  )
}
