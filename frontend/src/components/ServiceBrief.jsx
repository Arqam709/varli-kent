import { serviceBrief } from '../lib/serviceBrief.js'
import './servicePages.css'

export default function ServiceBrief({ language, service, color }) {
  const { heading, items } = serviceBrief(language, service)
  return (
    <div className="vk-service-brief" style={{ color }}>
      <p>{heading}</p>
      <ul>
        {items.map(item => <li key={item}>{item}</li>)}
      </ul>
    </div>
  )
}
