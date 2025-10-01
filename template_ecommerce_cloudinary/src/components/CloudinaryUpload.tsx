import React, { useState, useEffect } from 'react';
import { Upload, Button, Image, message, Spin } from 'antd';
import { UploadOutlined, DeleteOutlined } from '@ant-design/icons';
import type { UploadRequestOption } from 'rc-upload/lib/interface';
import { useDispatch, useSelector } from 'react-redux';
import { uploadProductImage } from '../store/slice/productSlice';
import type { AppDispatch, RootState } from '../store';

interface CloudinaryUploadProps {
    value?: string;
    onChange?: (url: string) => void;
    onFileChange?: (file: File | null) => void;
    maxSize?: number;
    disabled?: boolean;
}

const CloudinaryUpload: React.FC<CloudinaryUploadProps> = ({
    value,
    onChange,
    onFileChange,
    maxSize = 5,
    disabled = false,
}) => {
    const dispatch = useDispatch<AppDispatch>();
    const { uploadLoading } = useSelector((state: RootState) => state.product);

    const [imageUrl, setImageUrl] = useState<string>(value || '');
    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState<File | null>(null);
    useEffect(() => {
        setImageUrl(value || '');
    }, [value]);

    const validateFile = (file: File): boolean => {
        const isImage = file.type.startsWith('image/');
        if (!isImage) {
            message.error('Chỉ có thể upload file ảnh!');
            return false;
        }

        const isLtMaxSize = file.size / 1024 / 1024 < maxSize;
        if (!isLtMaxSize) {
            message.error(`File phải nhỏ hơn ${maxSize}MB!`);
            return false;
        }

        return true;
    };

    const handleUpload = async (options: UploadRequestOption) => {
        const { file, onSuccess, onError } = options;
        const uploadFile = file as File;

        if (!validateFile(uploadFile)) {
            return;
        }

        setLoading(true);
        setFile(uploadFile);

        try {
            const result = await dispatch(uploadProductImage(uploadFile)).unwrap();

            setImageUrl(result);
            onChange?.(result);
            onFileChange?.(uploadFile);
            message.success('Upload thành công!');

            if (onSuccess) {
                onSuccess(result);
            }
        } catch (error) {
            console.error('Upload error:', error);
            message.error('Upload thất bại!');

            if (onError) {
                onError(error as Error);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = () => {
        setImageUrl('');
        setFile(null);
        onChange?.('');
        onFileChange?.(null);
        message.success('Đã xóa ảnh');
    };

    const handlePreview = () => {
        if (imageUrl) {
            const newWindow = window.open();
            if (newWindow) {
                newWindow.document.write(`
                    <html>
                        <head><title>Preview Image</title></head>
                        <body style="margin:0; display:flex; justify-content:center; align-items:center; min-height:100vh; background:#f0f0f0;">
                            <img src="${imageUrl}" style="max-width:100%; max-height:100%; object-fit:contain;" />
                        </body>
                    </html>
                `);
            }
        }
    };

    return (
        <div className="cloudinary-upload">
            {imageUrl ? (
                <div className="uploaded-image">
                    <div className="image-preview mb-3">
                        <Image
                            src={imageUrl}
                            alt="Uploaded"
                            width={150}
                            height={150}
                            style={{ objectFit: 'cover', borderRadius: '8px' }}
                            preview={false}
                            onClick={handlePreview}
                            className="cursor-pointer"
                        />
                    </div>
                    <div className="image-actions flex gap-2">
                        <Button
                            size="small"
                            onClick={handlePreview}
                            icon={<UploadOutlined />}
                        >
                            Xem ảnh
                        </Button>
                        <Button
                            size="small"
                            danger
                            onClick={handleRemove}
                            icon={<DeleteOutlined />}
                            disabled={disabled}
                        >
                            Xóa ảnh
                        </Button>
                    </div>
                    {file && (
                        <div className="file-info mt-2 text-xs text-gray-500">
                            <div>File: {file.name}</div>
                            <div>Size: {(file.size / 1024 / 1024).toFixed(2)}MB</div>
                        </div>
                    )}
                </div>
            ) : (
                <div className="upload-area">
                    <Upload
                        customRequest={handleUpload}
                        showUploadList={false}
                        accept="image/*"
                        maxCount={1}
                        disabled={disabled || loading || uploadLoading}
                    >
                        <Button
                            icon={<UploadOutlined />}
                            loading={loading || uploadLoading}
                            disabled={disabled}
                            size="large"
                            className="upload-button"
                            style={{ height: '120px', width: '150px' }}
                        >
                            <div className="upload-text">
                                <div>{loading || uploadLoading ? 'Đang upload...' : 'Chọn ảnh'}</div>
                                <div className="text-xs mt-1 text-gray-500">
                                    Max {maxSize}MB
                                </div>
                            </div>
                        </Button>
                    </Upload>

                    {(loading || uploadLoading) && (
                        <div className="upload-progress mt-2 text-center">
                            <Spin size="small" />
                            <span className="ml-2 text-sm">Đang upload...</span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default CloudinaryUpload;