"use client"

import { useState } from "react"
import { Inbox, CheckCircle, XCircle, Clock, MessageCircle, Bell } from "lucide-react"
import { useMatches } from "@/lib/hooks/use-matches"
import { useNotifications } from "@/lib/hooks/use-notifications"
import { useAuth } from "@/lib/hooks/use-auth"
import { Modal, TextArea } from "@/components/ui/form-elements"

interface InboxTabProps {
  inboxViewRole: string
  setInboxViewRole: (role: string) => void
  availableRoles: string[]
}

export function InboxTab({
  inboxViewRole,
  setInboxViewRole,
  availableRoles,
}: InboxTabProps) {
  const { user } = useAuth()
  const { matches, updateMatchStatus, isLoading: matchesLoading } = useMatches()
  const { notifications, markAsRead, deleteNotification, isLoading: notificationsLoading } = useNotifications()
  
  const [activeTab, setActiveTab] = useState<"matches" | "notifications">("matches")
  const [respondingMatch, setRespondingMatch] = useState<any>(null)
  const [response, setResponse] = useState("")
  const [isResponding, setIsResponding] = useState(false)

  // Filter matches based on role
  const filteredMatches = matches.filter(match => {
    if (inboxViewRole === "landlord") return match.landlord_user_id === user?.id
    if (inboxViewRole === "tenant") return match.tenant_user_id === user?.id
    if (inboxViewRole === "agent") return match.agent_user_id === user?.id
    return true
  })

  // Filter notifications based on role context
  // This is a heuristic since notifications aren't strictly role-typed in DB yet
  const filteredNotifications = notifications.filter(n => {
    // If specific relation exists, use it
    if (inboxViewRole === "landlord" && n.related_property_id) return true
    if (inboxViewRole === "tenant" && n.related_housing_profile_id) return true
    // If generic or system match, maybe show to all? 
    // For now, showing all notifications to avoid hiding important info
    // TODO: Improve notification role tagging in backend
    return true
  })

  const handleAccept = async (matchId: string) => {
    try {
      await updateMatchStatus(matchId, "accepted")
    } catch (error) {
      console.error("Failed to accept match:", error)
    }
  }

  const handleDecline = async (matchId: string) => {
    try {
      await updateMatchStatus(matchId, "declined")
    } catch (error) {
      console.error("Failed to decline match:", error)
    }
  }

  const handleRespond = async () => {
    if (!respondingMatch) return
    setIsResponding(true)
    try {
      await updateMatchStatus(respondingMatch.id, "accepted", response)
      setRespondingMatch(null)
      setResponse("")
    } catch (error) {
      console.error("Failed to respond:", error)
    } finally {
      setIsResponding(false)
    }
  }

  const handleNotificationClick = async (notification: any) => {
    if (!notification.is_read) {
      await markAsRead(notification.id)
    }
  }

  const isLoading = matchesLoading || notificationsLoading

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="text-center text-slate-600">Loading...</div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-[#0F2537] mb-1">Inbox</h1>
          <p className="text-xs text-slate-600">Manage your matches and notifications.</p>
        </div>
        
        {/* Role Switcher */}
        {availableRoles.length > 1 && (
          <div className="flex bg-slate-100 p-1 rounded-lg">
            {availableRoles.map(role => (
              <button
                key={role}
                onClick={() => setInboxViewRole(role)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-all ${
                  inboxViewRole === role 
                    ? "bg-white text-[#0F2537] shadow-sm" 
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {role} View
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("matches")}
          className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors ${
            activeTab === "matches"
              ? "border-[#0F2537] text-[#0F2537]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Matches ({matches.length})
        </button>
        <button
          onClick={() => setActiveTab("notifications")}
          className={`px-4 py-2 text-xs font-medium border-b-2 transition-colors ${
            activeTab === "notifications"
              ? "border-[#0F2537] text-[#0F2537]"
              : "border-transparent text-slate-600 hover:text-slate-900"
          }`}
        >
          Notifications ({notifications.filter(n => !n.is_read).length})
        </button>
      </div>

      {/* Matches Tab */}
      {activeTab === "matches" && (
        <div className="space-y-4">
          {filteredMatches.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
              <Inbox className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-sm font-semibold text-[#0F2537] mb-2">No Matches Yet</h3>
              <p className="text-xs text-slate-600">
                When landlords or tenants match with you, they'll appear here.
              </p>
            </div>
          ) : (
            filteredMatches.map((match) => (
              <div
                key={match.id}
                className="bg-white rounded-xl border border-slate-200 p-4 hover:border-[#0F2537] transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-semibold text-[#0F2537]">
                        {match.property_title}
                      </h3>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${
                          match.status === "pending"
                            ? "bg-yellow-50 text-yellow-700 border border-yellow-200"
                            : match.status === "accepted"
                            ? "bg-green-50 text-green-700 border border-green-200"
                            : "bg-red-50 text-red-700 border border-red-200"
                        }`}
                      >
                        {match.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mb-2">
                      {match.tenant_name} • {match.tenant_borough} • {match.tenant_bedrooms} BR • {match.preferred_agent_name ? `Agent: ${match.preferred_agent_name}` : "Agent: The House"}
                    </p>
                    {match.landlord_message && (
                      <div className="bg-slate-50 p-3 rounded-lg mb-2">
                        <p className="text-xs text-slate-700">{match.landlord_message}</p>
                      </div>
                    )}
                    {match.tenant_response && (
                      <div className="bg-blue-50 p-3 rounded-lg">
                        <p className="text-[10px] font-medium text-blue-900 mb-1">Tenant Response:</p>
                        <p className="text-xs text-blue-700">{match.tenant_response}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions for pending matches */}
                {match.status === "pending" && match.tenant_user_id === user?.id && (
                  <div className="flex gap-2 pt-3 border-t border-slate-100">
                    <button
                      onClick={() => setRespondingMatch(match)}
                      className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-[#0F2537] text-white text-xs font-semibold rounded-lg hover:bg-[#1a4a6d]"
                    >
                      <MessageCircle className="w-3 h-3" />
                      Respond
                    </button>
                    <button
                      onClick={() => handleDecline(match.id)}
                      className="px-4 py-2 border border-red-200 text-red-600 text-xs font-semibold rounded-lg hover:bg-red-50"
                    >
                      <XCircle className="w-3 h-3 inline mr-1" />
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === "notifications" && (
        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
              <Bell className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-sm font-semibold text-[#0F2537] mb-2">No Notifications</h3>
              <p className="text-xs text-slate-600">You're all caught up!</p>
            </div>
          ) : (
            filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                className={`bg-white rounded-xl border p-4 cursor-pointer transition-colors ${
                  notification.is_read
                    ? "border-slate-200 hover:border-slate-300"
                    : "border-blue-200 bg-blue-50/30 hover:border-blue-300"
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-semibold text-[#0F2537]">{notification.title}</h3>
                      {!notification.is_read && (
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600">{notification.message}</p>
                    <p className="text-[10px] text-slate-400 mt-2">
                      {new Date(notification.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      deleteNotification(notification.id)
                    }}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Response Modal */}
      {respondingMatch && (
        <Modal onClose={() => setRespondingMatch(null)} title="Respond to Match" size="md">
          <div className="space-y-4">
            <div className="bg-slate-50 p-3 rounded-lg">
              <p className="text-xs font-medium text-[#0F2537] mb-1">{respondingMatch.property_title}</p>
              <p className="text-[10px] text-slate-600">{respondingMatch.landlord_message}</p>
            </div>

            <TextArea
              label="Your Response"
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              placeholder="I'm interested! When can we schedule a viewing?"
              rows={4}
            />

            <div className="flex gap-3">
              <button
                onClick={() => setRespondingMatch(null)}
                className="flex-1 py-2 border border-slate-200 text-slate-600 text-xs font-semibold rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleRespond}
                disabled={isResponding || !response.trim()}
                className="flex-1 py-2 bg-[#0F2537] text-white text-xs font-semibold rounded-lg hover:bg-[#1a4a6d] disabled:opacity-50"
              >
                {isResponding ? "Sending..." : "Send Response"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
