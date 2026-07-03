'use client'

import React, { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Upload, Image as ImageIcon, FileText, X } from 'lucide-react'
import { cn, parsePDFFile } from '@/lib/utils'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { voiceOptions, voiceCategories, DEFAULT_VOICE } from '@/lib/constants'
import { BookUploadFormValues } from '@/types'
import { useAuth } from '@clerk/nextjs'
import { toast } from 'sonner'
import { checkBookExists, createBook, saveBookSegments } from '@/lib/actions/book.actions'
import { upload } from '@vercel/blob/client'
import { title } from 'process'



// Define validation schema using Zod
const formSchema = z.object({
  pdfFile: z
    .custom<File>((val) => val instanceof File, {
      message: 'Book PDF file is required.',
    })
    .refine((file) => file.size <= 50 * 1024 * 1024, {
      message: 'PDF file must be less than 50MB.',
    })
    .refine((file) => file.type === 'application/pdf', {
      message: 'Only PDF files are allowed.',
    }),
  coverImage: z
    .custom<File>((val) => val instanceof File || val === null || val === undefined, {
      message: 'Invalid cover image.',
    })
    .optional()
    .nullable()
    .refine((file) => !file || file.size <= 10 * 1024 * 1024, {
      message: 'Cover image must be less than 10MB.',
    })
    .refine(
      (file) =>
        !file ||
        ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type),
      {
        message: 'Only JPEG, JPG, PNG, and WebP images are allowed.',
      }
    ),
  title: z.string().min(1, 'Title is required.'),
  author: z.string().min(1, 'Author name is required.'),
  voice: z.string().min(1, 'Assistant voice is required.'),
})

type FormValues = z.infer<typeof formSchema>

// Loading Overlay Component
const LoadingOverlay = ({ status }: { status: string }) => {
  return (
    <div className="loading-wrapper">
      <div className="loading-shadow-wrapper bg-white shadow-soft-lg border border-[var(--border-subtle)]">
        <div className="loading-shadow">
          <svg
            className="loading-animation text-[#663820] size-12"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <div className="loading-title">Synthesizing Your Book</div>
          <div className="loading-progress">
            <div className="loading-progress-item">
              <span className="loading-progress-status" />
              <span className="text-[var(--text-secondary)] font-medium">
                {status || 'Please wait while we process your PDF and prepare your interactive literary experience'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const UploadForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const { userId } = useAuth();
  const router = useRouter()
  const pdfInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)

  const [loadingStatus, setLoadingStatus] = useState('')

  // Initialize Form
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pdfFile: undefined,
      coverImage: null,
      title: '',
      author: '',
      voice: DEFAULT_VOICE,
    },
  })


  //watch() lets you listen to changes in a form field in real time without submitting the form. Whenever the value of pdfFile or coverImage changes, the component re-renders and these variables get the latest value.
  const pdfFile = form.watch('pdfFile')
  const coverImage = form.watch('coverImage')

  // Submit Handler
  const onSubmit = async (data: FormValues) => {
    if (!userId) {
      toast.error("User is not logged in"); //A toast is a small notification message that appears on the screen for a few seconds and then disappears automatically.
      return;
    }



    setIsSubmitting(true)
    console.log('Form values submitted:', data)

    // Simulate compilation steps for a premium experience
    try {
      const existsCheck = await checkBookExists(data.title, userId);
      if (existsCheck.exists && existsCheck.data) {
        toast.info("Book with same title already exists");
        form.reset();
        router.push(`/books/${existsCheck.data.slug}`)
        return;
      }
      const fileTitle = data.title.replace(/\s+/g, '-').toLowerCase();
      const pdfFile = data.pdfFile;

      const parsedPDF = await parsePDFFile(pdfFile);

      if (parsedPDF.content.length === 0) {
        toast.error("Failed to parse the pdf, Please try again with different file...");
        return;
      }


      const uploadPdfBlob = await upload(fileTitle, pdfFile, {
        access: 'public',
        handleUploadUrl: '/api/upload',
        contentType: 'application/pdf'
      });

      let coverUrl: string;

      if (data.coverImage) {
        const coverFile = data.coverImage;
        const uploadCoverBlob = await upload(`${fileTitle}_cover.png`, coverFile, {
          access: 'public',
          handleUploadUrl: '/api/upload',
          contentType: coverFile.type || 'image/jpeg'
        });
        coverUrl = uploadCoverBlob.url;
      }else{
        const response = await fetch(parsedPDF.cover);
        const blob = await response.blob();

        const uploadedCoverBlob = await upload(`${fileTitle}_cover.png`,blob,{
          access: 'public',
          handleUploadUrl: '/api/upload',
          contentType: 'image/jpeg'
        });
        coverUrl = uploadedCoverBlob.url;
      }
      const book = await createBook({
        clerkId: userId,
        title: data.title,
        author: data.author,
        persona: data.voice,
        fileURL: uploadPdfBlob.url,
        fileBlobKey: uploadPdfBlob.url,
        coverURL: coverUrl,
        coverBlobKey: coverUrl,
        fileSize: pdfFile.size,
      })

      if ('alreadyExists' in book && book.alreadyExists && book.data) {
        toast.info("Book with same title already exists");
        form.reset()
        router.push(`/books/${book.data.slug}`);
        return;
      }

      if (!book.success || !book.data) {
        toast.error("Failed to create book in database.");
        setIsSubmitting(false);
        return;
      }
      const segment = await saveBookSegments(book.data._id, userId, parsedPDF.content);
      if(!segment.success){
        toast.error("Failed to save book segment");
        throw new Error("Failed to save the book segment");
      }

      form.reset();
      router.push('/');
      
      setLoadingStatus('Uploading book PDF...')
      await new Promise((resolve) => setTimeout(resolve, 1500))

      setLoadingStatus('Analyzing book content & chapters...')
      await new Promise((resolve) => setTimeout(resolve, 1500))

      setLoadingStatus('Creating AI assistant voice...')
      await new Promise((resolve) => setTimeout(resolve, 1500))

      setLoadingStatus('Finalizing synthesis...')
      await new Promise((resolve) => setTimeout(resolve, 1000))

      router.push('/')
    } catch (error) {
      console.error(error)
      toast.error("Failed to upload book. Please try again.")
      setIsSubmitting(false)
    }
    finally {
      setIsSubmitting(false);
    }
  }

  // Handle PDF Drag & Drop / Click
  const handlePdfClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.upload-dropzone-remove')) {
      return
    }
    pdfInputRef.current?.click()
  }

  // Handle Cover Click
  const handleCoverClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.upload-dropzone-remove')) {
      return
    }
    coverInputRef.current?.click()
  }

  return (
    <div className="new-book-wrapper">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

          {/* 1. PDF File Upload */}
          <FormField
            control={form.control}
            name="pdfFile"
            render={({ field: { onChange } }) => (
              <FormItem className="space-y-2">
                <FormLabel className="form-label">Book PDF File</FormLabel>
                <FormControl>
                  <div>
                    <input
                      type="file"
                      accept="application/pdf"
                      ref={pdfInputRef}
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) onChange(file)
                      }}
                      className="hidden"
                    />
                    <div
                      onClick={handlePdfClick}
                      className={cn(
                        'upload-dropzone border-2 border-dashed border-[rgba(33,42,59,0.15)]',
                        pdfFile ? 'upload-dropzone-uploaded' : ''
                      )}
                    >
                      {pdfFile ? (
                        <div className="flex flex-col items-center p-4">
                          <FileText className="upload-dropzone-icon" />
                          <div className="flex items-center gap-2 max-w-xs">
                            <span className="upload-dropzone-text truncate block">
                              {pdfFile.name}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                onChange(undefined)
                                if (pdfInputRef.current) pdfInputRef.current.value = ''
                              }}
                              className="upload-dropzone-remove"
                              title="Remove file"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <Upload className="upload-dropzone-icon" />
                          <span className="upload-dropzone-text">Click to upload PDF</span>
                          <span className="upload-dropzone-hint">PDF file (max 50MB)</span>
                        </>
                      )}
                    </div>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* 2. Cover Image Upload */}
          <FormField
            control={form.control}
            name="coverImage"
            render={({ field: { onChange } }) => (
              <FormItem className="space-y-2">
                <FormLabel className="form-label">Cover Image (Optional)</FormLabel>
                <FormControl>
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      ref={coverInputRef}
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) onChange(file)
                      }}
                      className="hidden"
                    />
                    <div
                      onClick={handleCoverClick}
                      className={cn(
                        'upload-dropzone border-2 border-dashed border-[rgba(33,42,59,0.15)]',
                        coverImage ? 'upload-dropzone-uploaded' : ''
                      )}
                    >
                      {coverImage ? (
                        <div className="flex flex-col items-center p-4">
                          <ImageIcon className="upload-dropzone-icon" />
                          <div className="flex items-center gap-2 max-w-xs">
                            <span className="upload-dropzone-text truncate block">
                              {coverImage.name}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                onChange(null)
                                if (coverInputRef.current) coverInputRef.current.value = ''
                              }}
                              className="upload-dropzone-remove"
                              title="Remove image"
                            >
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <ImageIcon className="upload-dropzone-icon" />
                          <span className="upload-dropzone-text">Click to upload cover image</span>
                          <span className="upload-dropzone-hint">
                            Leave empty to auto-generate from PDF
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* 3. Title Input */}
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="form-label">Title</FormLabel>
                <FormControl>
                  <input
                    type="text"
                    placeholder="ex: Rich Dad Poor Dad"
                    className="form-input border border-[var(--border-subtle)] focus:outline-none focus:border-[#663820]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* 4. Author Input */}
          <FormField
            control={form.control}
            name="author"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className="form-label">Author Name</FormLabel>
                <FormControl>
                  <input
                    type="text"
                    placeholder="ex: Robert Kiyosaki"
                    className="form-input border border-[var(--border-subtle)] focus:outline-none focus:border-[#663820]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* 5. Voice Selector */}
          <FormField
            control={form.control}
            name="voice"
            render={({ field }) => (
              <FormItem className="space-y-4">
                <div className="flex items-center gap-1">
                  <FormLabel className="form-label mb-0">Choose Assistant Voice</FormLabel>
                  <span className="text-red-500 font-bold -mt-2 inline-block">•</span>
                </div>
                <FormControl>
                  <div className="space-y-6">
                    {/* Male Voices Group */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-[var(--text-secondary)]">
                        Male Voices
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {voiceCategories.male.map((key) => {
                          const voice = voiceOptions[key as keyof typeof voiceOptions]
                          const isSelected = field.value === key
                          return (
                            <div
                              key={key}
                              onClick={() => field.onChange(key)}
                              className={cn(
                                'voice-selector-option flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-all',
                                isSelected
                                  ? 'voice-selector-option-selected'
                                  : 'voice-selector-option-default'
                              )}
                            >
                              <div className="flex items-center justify-center mt-1 shrink-0">
                                <div
                                  className={cn(
                                    'w-4 h-4 rounded-full border flex items-center justify-center',
                                    isSelected
                                      ? 'border-[var(--accent-warm)]'
                                      : 'border-gray-300'
                                  )}
                                >
                                  {isSelected && (
                                    <div className="w-2.5 h-2.5 rounded-full bg-[var(--accent-warm)]" />
                                  )}
                                </div>
                              </div>
                              <div className="flex flex-col text-left">
                                <span className="font-bold text-[var(--text-primary)]">
                                  {voice.name}
                                </span>
                                <span className="text-xs text-[var(--text-muted)] mt-1 leading-normal">
                                  {voice.description}
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Female Voices Group */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-[var(--text-secondary)]">
                        Female Voices
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {voiceCategories.female.map((key) => {
                          const voice = voiceOptions[key as keyof typeof voiceOptions]
                          const isSelected = field.value === key
                          return (
                            <div
                              key={key}
                              onClick={() => field.onChange(key)}
                              className={cn(
                                'voice-selector-option flex items-start gap-3 p-4 border rounded-lg cursor-pointer transition-all',
                                isSelected
                                  ? 'voice-selector-option-selected'
                                  : 'voice-selector-option-default'
                              )}
                            >
                              <div className="flex items-center justify-center mt-1 shrink-0">
                                <div
                                  className={cn(
                                    'w-4 h-4 rounded-full border flex items-center justify-center',
                                    isSelected
                                      ? 'border-[var(--accent-warm)]'
                                      : 'border-gray-300'
                                  )}
                                >
                                  {isSelected && (
                                    <div className="w-2.5 h-2.5 rounded-full bg-[var(--accent-warm)]" />
                                  )}
                                </div>
                              </div>
                              <div className="flex flex-col text-left">
                                <span className="font-bold text-[var(--text-primary)]">
                                  {voice.name}
                                </span>
                                <span className="text-xs text-[var(--text-muted)] mt-1 leading-normal">
                                  {voice.description}
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Submit Button */}
          <button type="submit" className="form-btn mt-6" disabled={isSubmitting}>
            Begin Synthesis
          </button>
        </form>
      </Form>

      {/* Loading Overlay */}
      {isSubmitting && <LoadingOverlay status={loadingStatus} />}
    </div>
  )
}

export default UploadForm