import { getTopicTagName, topicTextFromTags } from '../../lib/catalog/topicTags'

// Lobinin konu etiketleri ve (varsa) özel konu açıklaması. Etiketlerden üretilmiş konu metni
// etiketlerle aynı bilgiyi taşıdığı için tekrar gösterilmez. Eski lobilerde yalnızca konu metni.
function RoomTopic({ topic, topicTags = [], className = 'room-list-topic' }) {
  const showText = topic && (topicTags.length === 0 || topic !== topicTextFromTags(topicTags))
  return (
    <>
      {topicTags.length > 0 && (
        <ul className="room-topic-tags" aria-label="Çalışma konuları">
          {topicTags.map((tag) => (
            <li key={tag} className="room-topic-tag">
              {getTopicTagName(tag)}
            </li>
          ))}
        </ul>
      )}
      {showText && <p className={className}>{topic}</p>}
    </>
  )
}

export default RoomTopic
