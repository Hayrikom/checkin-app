'use client'

import { useAccount, useConnect, useDisconnect, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { injected } from 'wagmi/connectors'

const CONTRACT_ADDRESS = '0x7F9326CaEf86b4c688591B8b9727d1Ab079FCD80' as const

const ABI = [
  { type: 'function', name: 'checkIn', inputs: [], outputs: [], stateMutability: 'nonpayable' },
  { type: 'function', name: 'checkInCount', inputs: [{ name: '', type: 'address' }], outputs: [{ name: '', type: 'uint256' }], stateMutability: 'view' },
  { type: 'function', name: 'canCheckIn', inputs: [{ name: 'user', type: 'address' }], outputs: [{ name: '', type: 'bool' }], stateMutability: 'view' },
  { type: 'function', name: 'totalCheckIns', inputs: [], outputs: [{ name: '', type: 'uint256' }], stateMutability: 'view' },
] as const

export default function Home() {
  const { address, isConnected } = useAccount()
  const { connect } = useConnect()
  const { disconnect } = useDisconnect()

  const { data: checkInCount } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: 'checkInCount',
    args: [address!],
    query: { enabled: !!address },
  })

  const { data: canCheckIn } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: 'canCheckIn',
    args: [address!],
    query: { enabled: !!address },
  })

  const { data: totalCheckIns } = useReadContract({
    address: CONTRACT_ADDRESS,
    abi: ABI,
    functionName: 'totalCheckIns',
  })

  const { data: hash, writeContract, isPending } = useWriteContract()
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash })

  function handleCheckIn() {
    writeContract({
      address: CONTRACT_ADDRESS,
      abi: ABI,
      functionName: 'checkIn',
    })
  }

  const shortAddress = address ? address.slice(0, 6) + '...' + address.slice(-4) : ''
  const txLink = hash ? 'https://basescan.org/tx/' + hash : ''

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-8 p-8">
      <h1 className="text-4xl font-bold tracking-tight">Base Check-in</h1>
      {!isConnected ? (
        <button
          onClick={() => connect({ connector: injected() })}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-xl transition"
        >
          Cuzdan Bagla
        </button>
      ) : (
        <div className="flex flex-col items-center gap-6 w-full max-w-sm">
          <div className="bg-zinc-900 rounded-xl p-4 w-full text-center">
            <p className="text-zinc-400 text-sm">Bagli Cuzdan</p>
            <p className="font-mono text-sm mt-1">{shortAddress}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full">
            <div className="bg-zinc-900 rounded-xl p-4 text-center">
              <p className="text-zinc-400 text-sm">Check-in Sayın</p>
              <p className="text-3xl font-bold mt-1">{checkInCount ? checkInCount.toString() : '0'}</p>
            </div>
            <div className="bg-zinc-900 rounded-xl p-4 text-center">
              <p className="text-zinc-400 text-sm">Toplam</p>
              <p className="text-3xl font-bold mt-1">{totalCheckIns ? totalCheckIns.toString() : '0'}</p>
            </div>
          </div>
          <button
            onClick={handleCheckIn}
            disabled={!canCheckIn || isPending || isConfirming}
            className={canCheckIn && !isPending && !isConfirming ? "w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-4 rounded-xl transition text-lg" : "w-full bg-zinc-700 text-zinc-400 cursor-not-allowed font-semibold px-8 py-4 rounded-xl text-lg"}
          >
            {isPending ? 'Cuzdanda Onayla...' : isConfirming ? 'Isleniyor...' : canCheckIn ? 'Check-in Yap' : 'Bugun Yapildi'}
          </button>
          {isSuccess && (
            <p className="text-green-400 text-sm">Check-in basarili!</p>
          )}
          {hash && (
            <a href={txLink} target="_blank" className="text-blue-400 text-xs underline">
              Basescanda goruntule
            </a>
          )}
          <button onClick={() => disconnect()} className="text-zinc-500 text-sm hover:text-zinc-300 transition">
            Baglantıyı Kes
          </button>
        </div>
      )}
    </main>
  )
}
