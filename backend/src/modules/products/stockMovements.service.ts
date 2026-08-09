import { prisma } from '../../config/db';
import { MovementType } from '@prisma/client';

export class StockMovementsService {
  /**
   * Modifies the stock for a product.
   * Runs within a transaction block if tx is provided (to support atomic multiline sales confirmations).
   */
  static async adjustStock(
    productId: number,
    quantityChanged: number,
    movementType: MovementType,
    reason: string,
    createdById: number,
    tx?: any
  ) {
    const client = tx || prisma;

    // Get current product state
    const product = await client.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      const error: any = new Error(`Product with ID ${productId} not found`);
      error.status = 404;
      throw error;
    }

    let newStock = product.currentStock;
    if (movementType === MovementType.IN) {
      newStock += quantityChanged;
    } else if (movementType === MovementType.OUT) {
      newStock -= quantityChanged;
    }

    // App-level safety check (second layer of defense before DB CHECK constraint)
    if (newStock < 0) {
      const error: any = new Error(
        `Insufficient stock for product "${product.name}" (SKU: ${product.sku}). Available: ${product.currentStock}, Requested deduction: ${quantityChanged}`
      );
      error.status = 409;
      error.field = 'quantityChanged';
      throw error;
    }

    // Create the stock movement log
    const movement = await client.stockMovement.create({
      data: {
        productId,
        quantityChanged,
        movementType,
        reason,
        createdById,
      },
    });

    // Update cached stock in the products table
    const updatedProduct = await client.product.update({
      where: { id: productId },
      data: {
        currentStock: newStock,
      },
    });

    return {
      movement,
      currentStock: updatedProduct.currentStock,
    };
  }
}
