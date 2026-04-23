import { toast } from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'

export function useToast() {
  const defaultOptions = {
    position: 'top-right',
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    theme: 'dark'
  }

  const success = (message, options = {}) => {
    toast.success(message, { ...defaultOptions, ...options })
  }

  const error = (message, options = {}) => {
    toast.error(message, { ...defaultOptions, ...options })
  }

  const warning = (message, options = {}) => {
    toast.warning(message, { ...defaultOptions, ...options })
  }

  const info = (message, options = {}) => {
    toast.info(message, { ...defaultOptions, ...options })
  }

  const loading = (message, options = {}) => {
    return toast.loading(message, { ...defaultOptions, ...options })
  }

  const update = (toastId, options = {}) => {
    toast.update(toastId, { ...defaultOptions, ...options })
  }

  const dismiss = (toastId) => {
    toast.dismiss(toastId)
  }

  return {
    success,
    error,
    warning,
    info,
    loading,
    update,
    dismiss
  }
}
