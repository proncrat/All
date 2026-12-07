export interface ChatMember {
  id: number
  name: string
  pfp: string | null
  link_id: string
  is_creator?: boolean // only on the members endpoint
}

export interface ChatSummary {
  chatid: number
  name: string | null
  members: ChatMember[] // everyone except you
  last_message_id: number | null
}

/** What the send box needs to know about the message being replied to. */
export interface ReplyTarget {
  id: number
  name: string
  text: string
  type: string
}
