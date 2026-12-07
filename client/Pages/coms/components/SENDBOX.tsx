import { useSendMessage } from '@/client/hooks/usemessages'
import { TextInput } from '@/client/components/TextInput'
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { FaFileUpload } from 'react-icons/fa'
import { IoClose } from 'react-icons/io5'
import { Preview } from './ImgPreview'
import { FaMicrophone } from 'react-icons/fa'
import { useSession } from '@/lib/auth'
import { Spinner } from '../../Util/SpinnerBox'
import { replyPreview } from './messages'
import type { ReplyTarget } from '@/client/models/chat'

export function Sendbox({
  replyTo = null,
  onCancelReply,
}: {
  replyTo?: ReplyTarget | null
  onCancelReply?: () => void
}) {
  const baseUpload = {
    active: false,
    filename: '',
    filetype: '',
    data: '',
    previewUrl: '',
  }

  const [fileUpload, setFileUpload] = useState(baseUpload)

  function imgHandler(e) {
    const value = URL.createObjectURL(e.target.files[0])
    setFileUpload({
      ...fileUpload,
      ['previewUrl']: value,
      ['data']: e.target.files[0],
      ['filename']: e.target.files[0].name,
      active: true,
    })
  }

  const [text, setText] = useState('')
  const { id } = useParams()
  const sendmessage = useSendMessage()
  const inputRef = useRef<HTMLInputElement>(null)

  const [mutationstate, statecontrol] = useState('')

  const { data: session, isPending: seshpend } = useSession()

  // picking "Reply" on a message puts the cursor straight in the box
  useEffect(() => {
    if (replyTo) inputRef.current?.focus()
  }, [replyTo])

  const handleSubmit = async (e) => {
    e.preventDefault()

    const data = {
      chatid: id,
      senderid: null,
      type: 'text',
      text: e.target.text.value,
      send_date: null,
      reply_to: replyTo?.id ?? null,
    }

    try {
      statecontrol('pending')
      onCancelReply?.()
      await sendmessage.mutateAsync({
        data,
        sender: {
          id: 123,
          name: session.user.displayUsername,
          pfp: session.user.image,
        },
        // shown on the optimistic row until the real one comes back
        reply: replyTo,
      })
      statecontrol('success')
      setText('')
    } catch (error) {
      statecontrol('error')
      console.error('Mutation failed:', error)
    }
  }

  function handler(e) {
    setText(e.target.value)
  }

  return (
    <form className="p-2" onSubmit={handleSubmit}>
      {fileUpload.active && (
        <Preview file={fileUpload} callback={setFileUpload} />
      )}

      {replyTo && (
        <div className="mb-2 flex items-center gap-2 rounded-md border-l-2 border-zinc-500 bg-white/5 px-3 py-1.5 text-sm">
          <p className="min-w-0 flex-1 truncate text-zinc-400">
            Replying to{' '}
            <span className="font-medium text-zinc-200">{replyTo.name}</span>
            {' · '}
            {replyPreview(replyTo.type, replyTo.text)}
          </p>
          <button
            type="button"
            onClick={onCancelReply}
            aria-label="Cancel reply"
            className="shrink-0 rounded p-0.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <IoClose size={16} />
          </button>
        </div>
      )}

      <div className="flex gap-3 ">
        <label
          htmlFor="hiddenFileInput"
          className="bg-gray-700 w-8 aspect-square rounded flex justify-center items-center cursor-pointer"
        >
          <FaFileUpload size={'20px'} />
        </label>
        <input
          onChange={imgHandler}
          type="file"
          id="hiddenFileInput"
          style={{ display: 'none' }}
        />
        <button className="bg-gray-700 w-8 aspect-square rounded flex justify-center items-center cursor-pointer">
          <FaMicrophone size={'20px'} />
        </button>
        <TextInput
          ref={inputRef}
          start={
            mutationstate == 'pending' && (
              <div className="w-3">
                <Spinner />
              </div>
            )
          }
          value={text}
          onChange={handler}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && replyTo) onCancelReply?.()
          }}
          spellCheck="false"
          type="text"
          autoComplete="off"
          name={'text'}
        />
      </div>
    </form>
  )
}
