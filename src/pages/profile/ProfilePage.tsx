import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery, useMutation } from '@tanstack/react-query'
import { getProfile, updateProfile, changePassword } from '@/api/profileService'
import { Card, Skeleton } from '@/components/ui/index'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { User, Mail, Phone, MapPin, Lock } from 'lucide-react'
import { useToastStore } from '@/store/toastStore'

export function ProfilePage() {
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const addToast = useToastStore((state) => state.addToast)

  const { data: profileData, isLoading, refetch } = useQuery({
    queryKey: ['profile'],
    queryFn: () => getProfile(),
  })

  const profile = profileData?.data

  const [profileForm, setProfileForm] = useState({
    firstName: profile?.firstName || '',
    lastName: profile?.lastName || '',
    phone: profile?.phone || '',
    address: profile?.address || '',
    city: profile?.city || '',
    zipCode: profile?.zipCode || '',
  })

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const updateMutation = useMutation({
    mutationFn: () => updateProfile(profileForm),
    onSuccess: () => {
      addToast('Profil mis à jour!', 'success')
      setIsEditingProfile(false)
      refetch()
    },
    onError: (error: any) => {
      addToast(error.response?.data?.message || 'Erreur', 'error')
    },
  })

  const passwordMutation = useMutation({
    mutationFn: () => changePassword(passwordForm),
    onSuccess: () => {
      addToast('Mot de passe changé!', 'success')
      setIsChangingPassword(false)
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
    },
    onError: (error: any) => {
      addToast(error.response?.data?.message || 'Erreur', 'error')
    },
  })

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    await updateMutation.mutateAsync()
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      addToast('Les mots de passe ne correspondent pas', 'error')
      return
    }
    await passwordMutation.mutateAsync()
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.4 },
    },
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold mb-2">Mon Profil</h1>
        <p className="text-neutral-600">Gérez vos informations personnelles.</p>
      </motion.div>

      {/* Profile Info */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid md:grid-cols-3 gap-6"
      >
        {/* Avatar & Basic Info */}
        <motion.div variants={itemVariants}>
          {isLoading ? (
            <Skeleton className="h-64 rounded-2xl" />
          ) : (
            <Card className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-4">
                <User className="w-10 h-10 text-primary-600" />
              </div>

              <h2 className="text-2xl font-bold mb-1">
                {profile?.firstName} {profile?.lastName}
              </h2>
              <p className="text-neutral-600 mb-4">{profile?.email}</p>

              <div className="space-y-2 text-left">
                {profile?.phone && (
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <Phone className="w-4 h-4" />
                    {profile.phone}
                  </div>
                )}
                {profile?.address && (
                  <div className="flex items-center gap-2 text-sm text-neutral-600">
                    <MapPin className="w-4 h-4" />
                    {profile.address}
                  </div>
                )}
              </div>
            </Card>
          )}
        </motion.div>

        {/* Contact & Address */}
        <motion.div variants={itemVariants} className="md:col-span-2">
          {isLoading ? (
            <Skeleton className="h-64 rounded-2xl" />
          ) : (
            <Card className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold">Informations personnelles</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditingProfile(!isEditingProfile)}
                >
                  {isEditingProfile ? 'Annuler' : 'Modifier'}
                </Button>
              </div>

              <form
                onSubmit={handleUpdateProfile}
                className="space-y-4"
              >
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    label="Prénom"
                    value={profileForm.firstName}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        firstName: e.target.value,
                      })
                    }
                    disabled={!isEditingProfile}
                  />
                  <Input
                    label="Nom"
                    value={profileForm.lastName}
                    onChange={(e) =>
                      setProfileForm({...profileForm, lastName: e.target.value})
                    }
                    disabled={!isEditingProfile}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    label="Téléphone"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({...profileForm, phone: e.target.value})
                    }
                    disabled={!isEditingProfile}
                    icon={<Phone className="w-4 h-4" />}
                  />
                  <Input
                    label="Email"
                    value={profile?.email || ''}
                    disabled
                    icon={<Mail className="w-4 h-4" />}
                  />
                </div>

                <Input
                  label="Adresse"
                  value={profileForm.address}
                  onChange={(e) =>
                    setProfileForm({...profileForm, address: e.target.value})
                  }
                  disabled={!isEditingProfile}
                  icon={<MapPin className="w-4 h-4" />}
                />

                <div className="grid md:grid-cols-3 gap-4">
                  <Input
                    label="Ville"
                    value={profileForm.city}
                    onChange={(e) =>
                      setProfileForm({...profileForm, city: e.target.value})
                    }
                    disabled={!isEditingProfile}
                  />
                  <Input
                    label="Code postal"
                    value={profileForm.zipCode}
                    onChange={(e) =>
                      setProfileForm({...profileForm, zipCode: e.target.value})
                    }
                    disabled={!isEditingProfile}
                  />
                </div>

                {isEditingProfile && (
                  <div className="flex gap-3">
                    <Button
                      type="submit"
                      variant="primary"
                      fullWidth
                      isLoading={updateMutation.isPending}
                    >
                      Enregistrer
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      fullWidth
                      onClick={() => setIsEditingProfile(false)}
                    >
                      Annuler
                    </Button>
                  </div>
                )}
              </form>
            </Card>
          )}
        </motion.div>
      </motion.div>

      {/* Security */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants}>
          <Card className="p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold">Sécurité</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsChangingPassword(!isChangingPassword)}
              >
                {isChangingPassword ? 'Annuler' : 'Changer mot de passe'}
              </Button>
            </div>

            {isChangingPassword ? (
              <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
                <Input
                  label="Mot de passe actuel"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      currentPassword: e.target.value,
                    })
                  }
                  icon={<Lock className="w-4 h-4" />}
                />
                <Input
                  label="Nouveau mot de passe"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      newPassword: e.target.value,
                    })
                  }
                  icon={<Lock className="w-4 h-4" />}
                />
                <Input
                  label="Confirmer mot de passe"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      confirmPassword: e.target.value,
                    })
                  }
                  icon={<Lock className="w-4 h-4" />}
                />

                <div className="flex gap-3">
                  <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    isLoading={passwordMutation.isPending}
                  >
                    Changer
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    fullWidth
                    onClick={() => setIsChangingPassword(false)}
                  >
                    Annuler
                  </Button>
                </div>
              </form>
            ) : (
              <p className="text-neutral-600">
                Cliquez sur "Changer mot de passe" pour modifier votre mot de passe.
              </p>
            )}
          </Card>
        </motion.div>
      </motion.div>
    </div>
  )
}
