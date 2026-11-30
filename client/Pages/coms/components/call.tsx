import { useState } from 'react'
import { FcEndCall } from 'react-icons/fc'
import { BiSolidMicrophone, BiSolidMicrophoneOff } from 'react-icons/bi'
import { TbHeadphones, TbHeadphonesOff } from 'react-icons/tb'
import { FaChevronCircleDown, FaChevronCircleUp } from 'react-icons/fa'
import { IoVideocam, IoVideocamOff } from 'react-icons/io5'
import { LuScreenShare, LuScreenShareOff } from 'react-icons/lu'
import { useSession } from '@/lib/auth'
import type { ChatMember } from '@/client/apis/messagesapi'
import { useActiveCall } from '../../Util/call/Context'

/**
 * A <video> bound to a MediaStream. Always muted: call audio plays through
 * the main call component's <audio>, and muted video is always allowed to autoplay.
 */
function VideoTile({
  stream,
  mirror = false,
  fit = 'cover',
}: {
  stream: MediaStream
  mirror?: boolean
  fit?: 'cover' | 'contain'
}) {
  return (
    <video
      autoPlay
      playsInline
      muted
      ref={(node) => {
        if (node && node.srcObject !== stream) node.srcObject = stream
      }}
      className={`absolute inset-0 w-full h-full rounded-sm bg-black ${
        fit === 'contain' ? 'object-contain' : 'object-cover'
      } ${mirror ? '-scale-x-100' : ''}`}
    />
  )
}

function Participant({
  name,
  pfp,
  status,
  gone = false,
  cam,
  self = false,
  small = false,
}: {
  name: string
  pfp?: string | null
  status?: string
  gone?: boolean
  cam?: MediaStream | null
  self?: boolean
  small?: boolean // thumbnail size, used while a screen share takes the stage
}) {
  return (
    <div
      className={`relative aspect-video shrink-0 rounded-sm bg-black/40 flex flex-col gap-2 justify-center items-center overflow-hidden transition-opacity ${
        small ? 'w-40 sm:w-56' : 'w-full sm:w-[calc(50%-0.25rem)] max-w-150'
      } ${gone ? 'opacity-40 grayscale' : ''}`}
    >
      {cam ? (
        <>
          <VideoTile stream={cam} mirror={self} />
          <p className="absolute left-2 bottom-2 px-2 py-0.5 rounded-sm bg-black/60 text-sm">
            {name}
            {status && <span className="text-zinc-400"> · {status}</span>}
          </p>
        </>
      ) : (
        <>
          {pfp ? (
            <img
              className={`${small ? 'size-12' : 'size-24'} rounded-full object-cover`}
              src={pfp}
              alt=""
            />
          ) : (
            <div
              className={`${small ? 'size-12 text-lg' : 'size-24 text-3xl'} rounded-full bg-zinc-700 flex items-center justify-center uppercase`}
            >
              {name?.[0] ?? '?'}
            </div>
          )}
          <p className={`font-medium ${small ? 'text-sm' : ''}`}>{name}</p>
          {status && <p className="text-xs text-zinc-400">{status}</p>}
        </>
      )}
    </div>
  )
}

/**
 * In-chat view of the active call. All call logic lives in the main call
 * component (Util/Calls.tsx); this just shows it and drives its controls.
 */
export function Call({ members }: { members: ChatMember[] }) {
  const call = useActiveCall()
  const { data: session } = useSession()
  const [expanded, setExpanded] = useState(false)

  if (!call?.inCall) return null

  const other = members.find((m) => m.link_id === call.otherID)
  const otherName = other?.name ?? call.otherName
  const myName = session?.user.name ?? 'You'

  // screen shares get their own big tiles above the people
  const screens = [
    call.remoteScreen && { stream: call.remoteScreen, label: otherName },
    call.localScreen && { stream: call.localScreen, label: 'Your screen' },
  ].filter(Boolean) as { stream: MediaStream; label: string }[]

  const media = !call.otherLeft // nothing to share once they've left
  const button = 'px-2 py-1 rounded-sm cursor-pointer transition-all'
  const off = 'hover:bg-[#6363633b]'
  const on = 'bg-sky-700'

  return (
    <div
      className={`absolute top-12 inset-x-0 bg-[#11001cf4] flex flex-col gap-4 p-6 z-10 items-center overflow-auto ${
        expanded || screens.length ? 'bottom-0' : 'max-h-[calc(100%-3rem)]'
      }`}
    >
      {screens.length > 0 && (
        <div className="w-full flex-1 min-h-0 grid gap-2 grid-cols-[repeat(auto-fit,minmax(300px,1fr))]">
          {screens.map((s) => (
            <div
              key={s.stream.id}
              className="relative min-h-60 rounded-sm bg-black overflow-hidden"
            >
              <VideoTile stream={s.stream} fit="contain" />
              <p className="absolute left-2 bottom-2 px-2 py-0.5 rounded-sm bg-black/60 text-sm">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* centred row of 16:9 cards; wraps to one per line on narrow screens */}
      <div className="flex flex-wrap justify-center gap-2 p-2 w-full shrink-0">
        <Participant
          name={myName}
          pfp={session?.user.image}
          status={call.micOn ? undefined : 'Muted'}
          cam={call.localCam}
          self
          small={screens.length > 0}
        />
        <Participant
          name={otherName}
          pfp={other?.pfp}
          status={call.otherLeft ? 'Disconnected' : call.connectionStatus}
          gone={call.otherLeft}
          cam={call.otherLeft ? null : call.remoteCam}
          small={screens.length > 0}
        />
      </div>

      {call.otherLeft && (
        <p className="text-sm text-zinc-300">{otherName} left the call.</p>
      )}

      <div className="flex justify-center gap-2 bg-black p-2 rounded-sm shrink-0">
        <button
          onClick={call.toggleMute}
          aria-label={call.micOn ? 'Mute' : 'Unmute'}
          className={`${button} ${call.micOn ? off : 'bg-red-700'}`}
        >
          {call.micOn ? (
            <BiSolidMicrophone size={'20px'} />
          ) : (
            <BiSolidMicrophoneOff size={'20px'} />
          )}
        </button>
        <button
          onClick={call.toggleDeafen}
          aria-label={call.soundOn ? 'Deafen' : 'Undeafen'}
          className={`${button} ${call.soundOn ? off : 'bg-red-700'}`}
        >
          {call.soundOn ? (
            <TbHeadphones size={'20px'} />
          ) : (
            <TbHeadphonesOff size={'20px'} />
          )}
        </button>
        <button
          onClick={call.toggleCam}
          disabled={!media}
          aria-label={call.camOn ? 'Turn camera off' : 'Turn camera on'}
          className={`${button} ${call.camOn ? on : off} disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          {call.camOn ? (
            <IoVideocam size={'20px'} />
          ) : (
            <IoVideocamOff size={'20px'} />
          )}
        </button>
        <button
          onClick={call.toggleScreen}
          disabled={!media}
          aria-label={call.screenOn ? 'Stop sharing screen' : 'Share screen'}
          className={`${button} ${call.screenOn ? on : off} disabled:opacity-40 disabled:cursor-not-allowed`}
        >
          {call.screenOn ? (
            <LuScreenShareOff size={'20px'} />
          ) : (
            <LuScreenShare size={'20px'} />
          )}
        </button>
        <button
          onClick={call.hangUp}
          aria-label={call.otherLeft ? 'Close call' : 'Hang up'}
          className={`${button} ${off}`}
        >
          <FcEndCall size={'20px'} />
        </button>
        <button
          onClick={() => setExpanded((v) => !v)}
          aria-label={expanded ? 'Shrink call' : 'Expand call'}
          className={`${button} ${off}`}
        >
          {expanded ? (
            <FaChevronCircleUp size={'20px'} />
          ) : (
            <FaChevronCircleDown size={'20px'} />
          )}
        </button>
      </div>
    </div>
  )
}
