'use client';

interface PaymentMethodProps {
    selected: string;
    onSelect: (method: string) => void;
    onClose: () => void;
    walletBalance: number;
}

export default function PaymentMethodSelector({
    selected,
    onSelect,
    onClose,
    walletBalance,
}: PaymentMethodProps) {
    const paymentMethods = [
        {
            id: 'cash',
            name: 'Cash',
            description: 'Pay with cash after the ride',
            icon: '💵',
        },
        {
            id: 'wallet',
            name: 'Wallet',
            description: `Balance: $${walletBalance.toFixed(2)}`,
            icon: '👛',
            disabled: walletBalance <= 0,
        },
        {
            id: 'card',
            name: 'Credit/Debit Card',
            description: 'Pay securely with your card',
            icon: '💳',
        },
        {
            id: 'mobile_money',
            name: 'Mobile Money',
            description: 'M-Pesa, MTN Mobile Money, etc.',
            icon: '📱',
        },
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative glass rounded-3xl p-6 w-full max-w-md animate-slide-up">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold gradient-text">Payment Method</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="space-y-3">
                    {paymentMethods.map((method) => (
                        <button
                            key={method.id}
                            onClick={() => !method.disabled && onSelect(method.id)}
                            disabled={method.disabled}
                            className={`w-full p-4 rounded-xl border-2 transition-all ${selected === method.id
                                    ? 'border-primary-600 bg-primary-50'
                                    : 'border-gray-200 hover:border-primary-300'
                                } ${method.disabled ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-lg'}`}
                        >
                            <div className="flex items-center gap-4">
                                <div className="text-3xl">{method.icon}</div>
                                <div className="flex-1 text-left">
                                    <p className="font-semibold text-gray-900">{method.name}</p>
                                    <p className="text-sm text-gray-600">{method.description}</p>
                                </div>
                                {selected === method.id && (
                                    <svg
                                        className="w-6 h-6 text-primary-600"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fillRule="evenodd"
                                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                )}
                            </div>
                        </button>
                    ))}
                </div>

                {/* Info */}
                <div className="mt-6 p-4 bg-blue-50 rounded-xl">
                    <p className="text-sm text-blue-800">
                        💡 You can add funds to your wallet from your profile page
                    </p>
                </div>
            </div>
        </div>
    );
}
