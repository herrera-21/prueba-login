import { Trash2 } from 'lucide-react'
import { Button } from '../../components/ui/Button.jsx'
import { Modal } from '../../components/ui/Modal.jsx'

export function DeleteProductDialog({
  open,
  product,
  isDeleting,
  onClose,
  onConfirm,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Eliminar producto"
      description="Esta acción no se puede deshacer."
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isDeleting}>
            Cancelar
          </Button>
          <Button
            variant="danger"
            leftIcon={Trash2}
            isLoading={isDeleting}
            onClick={onConfirm}
          >
            Eliminar producto
          </Button>
        </>
      }
    >
      <p className="text-sm leading-6 text-slate-600">
        ¿Seguro que deseas eliminar{' '}
        <strong className="font-semibold text-slate-900">
          {product?.name}
        </strong>
        ? El producto se quitará del inventario de forma permanente.
      </p>
    </Modal>
  )
}
