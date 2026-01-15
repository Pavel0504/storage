import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ViewMode, BreadcrumbItem, Folder } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useSelection, useSort, SortField, SortOrder } from '../../hooks';
import { isMobileDevice } from '../../utils';
import Layout from '../../components/Layout/Layout';
import Toolbar from '../../components/Toolbar/Toolbar';
import ActiveFilters from '../../components/Toolbar/ActiveFilters';
import ContinueBanner from '../../components/ContinueBanner/ContinueBanner';
import GridView from '../../components/ContentView/GridView';
import ListView from '../../components/ContentView/ListView';
import SelectionActionBar from '../../components/SelectionActionBar/SelectionActionBar';
import ContextMenu, { createContextMenuItems } from '../../components/ContextMenu/ContextMenu';
import CreateFolderModal from '../../components/Modals/CreateFolderModal';
import UploadModal from '../../components/Modals/UploadModal';
import DeleteModal from '../../components/Modals/DeleteModal';
import RenameModal from '../../components/Modals/RenameModal';
import { VideoPlayer, ImageLightbox, PdfViewer } from '../../components/Viewers';
import { DateRange } from '../../components/Toolbar/DateFilter';
import { foldersService, filesService, videoService } from '../../services';

interface ContentItem {
  id: string;
  name: string;
  type: 'folder' | 'file';
  created_at: string;
  updated_at: string;
  thumbnail?: string | null;
  isViewed?: boolean;
  file?: any;
  folder?: Folder;
}

interface UnfinishedVideo {
  fileId: string;
  fileName: string;
  positionSeconds: number;
  durationSeconds: number;
}

export default function MainPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const currentFolderId = searchParams.get('folder');

  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [isMobile] = useState(isMobileDevice());
  const [folderPath, setFolderPath] = useState<Folder[]>([]);

  const {
    selectedIds,
    isSelected,
    select,
    deselect,
    toggle,
    selectAll,
    clearSelection,
    hasSelection,
    selectionCount,
  } = useSelection();

  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<DateRange | null>(null);
  const { sortField, sortOrder, setSort, clearSort } = useSort({
    initialField: 'created_at',
    initialOrder: 'desc',
  });
  const [viewMode, setViewMode] = useState<ViewMode>(
    user?.settings?.viewMode || ViewMode.Grid
  );

  const handleClearAllFilters = () => {
    setSearchQuery('');
    setDateFilter(null);
    clearSort();
  };

  const [unfinishedVideo, setUnfinishedVideo] = useState<UnfinishedVideo | null>(null);

  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    item: ContentItem;
  } | null>(null);

  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [itemsToDelete, setItemsToDelete] = useState<ContentItem[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [itemToRename, setItemToRename] = useState<ContentItem | null>(null);

  const [videoPlayerState, setVideoPlayerState] = useState<{
    isOpen: boolean;
    fileId: string;
    fileName: string;
    streamUrl: string;
  } | null>(null);

  const [imageLightboxState, setImageLightboxState] = useState<{
    isOpen: boolean;
    imageUrl: string;
    fileName: string;
  } | null>(null);

  const [pdfViewerState, setPdfViewerState] = useState<{
    isOpen: boolean;
    pdfUrl: string;
    fileName: string;
  } | null>(null);

  const breadcrumbs: BreadcrumbItem[] = [
    { id: null, name: 'Главная', path: '/' },
    ...folderPath.map((folder) => ({
      id: folder.id,
      name: folder.name,
      path: `/?folder=${folder.id}`,
    })),
  ];

  useEffect(() => {
    loadFolderPath();
  }, [currentFolderId]);

  useEffect(() => {
    loadContent();
    loadUnfinishedVideo();
    clearSelection();
  }, [currentFolderId, searchQuery, dateFilter]);

  const loadFolderPath = async () => {
    if (!currentFolderId) {
      setFolderPath([]);
      return;
    }

    try {
      const path: Folder[] = [];
      let folderId: string | null = currentFolderId;

      while (folderId) {
        const folder = await foldersService.getFolder(folderId);
        path.unshift(folder);
        folderId = folder.parent_id;
      }

      setFolderPath(path);
    } catch (error) {
      console.error('Error loading folder path:', error);
      showToast('error', 'Не удалось загрузить путь к папке');
      setFolderPath([]);
    }
  };

  const loadContent = async () => {
    setLoading(true);
    try {
      const filters = {
        search: searchQuery || undefined,
        dateFrom: dateFilter?.from ? dateFilter.from.toISOString() : undefined,
        dateTo: dateFilter?.to ? dateFilter.to.toISOString() : undefined,
      };

      const [folders, files] = await Promise.all([
        foldersService.getFolders(currentFolderId, filters),
        filesService.getFiles(currentFolderId, filters),
      ]);

      const folderItems: ContentItem[] = folders.map((folder) => ({
        id: folder.id,
        name: folder.name,
        type: 'folder' as const,
        created_at: folder.created_at,
        updated_at: folder.updated_at,
        thumbnail: folder.thumbnail,
        folder,
      }));

      const fileItems: ContentItem[] = files.map((file) => ({
        id: file.id,
        name: file.name,
        type: 'file' as const,
        created_at: file.created_at,
        updated_at: file.updated_at,
        thumbnail: file.thumbnail_path,
        file,
      }));

      const allItems = [...folderItems, ...fileItems];
      setItems(allItems);
    } catch (error) {
      console.error('Error loading content:', error);
      showToast('error', 'Не удалось загрузить содержимое');
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const sortedItems = useMemo(() => {
    const sorted = [...items];

    sorted.sort((a, b) => {
      let compareValue = 0;

      switch (sortField) {
        case 'name':
          compareValue = a.name.localeCompare(b.name, 'ru');
          break;
        case 'created_at':
          compareValue = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          break;
        case 'updated_at':
          compareValue = new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime();
          break;
        case 'size':
          const sizeA = a.file?.size || 0;
          const sizeB = b.file?.size || 0;
          compareValue = sizeA - sizeB;
          break;
      }

      return sortOrder === 'asc' ? compareValue : -compareValue;
    });

    return sorted;
  }, [items, sortField, sortOrder]);

  const loadUnfinishedVideo = async () => {
    try {
      const hidden = localStorage.getItem('continueBannerHidden');
      if (hidden === 'true') {
        setUnfinishedVideo(null);
        return;
      }

      const lastVideo = await videoService.getLastUnfinishedVideo();

      if (lastVideo && lastVideo.file) {
        setUnfinishedVideo({
          fileId: lastVideo.file_id,
          fileName: lastVideo.file.name,
          positionSeconds: lastVideo.position_seconds,
          durationSeconds: lastVideo.duration_seconds,
        });
      } else {
        setUnfinishedVideo(null);
      }
    } catch (error) {
      console.error('Error loading unfinished video:', error);
      setUnfinishedVideo(null);
    }
  };

  const openFolder = (folderId: string) => {
    clearSelection();
    setIsSelectionMode(false);
    navigate(`/?folder=${folderId}`);
  };

  const handleBack = () => {
    if (folderPath.length > 0) {
      const parentFolder = folderPath[folderPath.length - 2];
      if (parentFolder) {
        navigate(`/?folder=${parentFolder.id}`);
      } else {
        navigate('/');
      }
    } else {
      navigate('/');
    }
  };

  const handleNavigate = (item: BreadcrumbItem) => {
    if (!item.path) return;

    const targetFolderId = item.id;
    if (targetFolderId === currentFolderId) {
      return;
    }

    clearSelection();
    setIsSelectionMode(false);
    navigate(item.path);
  };

  const handleCreateFolder = () => {
    setIsCreateFolderModalOpen(true);
  };

  const handleCreateFolderSubmit = async (name: string) => {
    try {
      const newFolder = await foldersService.createFolder({
        name,
        parent_id: currentFolderId,
      });

      const newItem: ContentItem = {
        id: newFolder.id,
        name: newFolder.name,
        type: 'folder',
        created_at: newFolder.created_at,
        updated_at: newFolder.updated_at,
        thumbnail: newFolder.thumbnail,
        folder: newFolder,
      };

      setItems((prev) => [newItem, ...prev]);

      console.log('Папка успешно создана:', newFolder.name);
    } catch (error) {
      console.error('Ошибка при создании папки:', error);
      throw error;
    }
  };

  const handleUploadFiles = () => {
    setIsUploadModalOpen(true);
  };

  const handleUploadSubmit = async (files: File[]) => {
    await loadContent();
  };

  const handleContinueVideo = async (fileId: string) => {
    const item = items.find(i => i.id === fileId);
    if (item && item.type === 'file' && item.file?.type === 'video') {
      await openVideoPlayer(fileId, item.name);
    }
  };

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
  };

  const handleItemClick = (item: ContentItem) => {
    if (isMobile) {
      if (isSelectionMode) {
        toggle(item.id);
      } else {
        handleItemOpen(item);
      }
    } else {
      toggle(item.id);
    }
  };

  const handleItemDoubleClick = (item: ContentItem) => {
    if (!isMobile) {
      handleItemOpen(item);
    }
  };

  const handleItemOpen = async (item: ContentItem) => {
    if (item.type === 'folder') {
      openFolder(item.id);
    } else if (item.file?.type === 'video') {
      await openVideoPlayer(item.id, item.name);
    } else if (item.file?.type === 'image') {
      await openImageLightbox(item.id, item.name);
    } else if (item.file?.type === 'document') {
      await openPdfViewer(item.id, item.name);
    } else {
      showToast('info', 'Просмотр этого типа файлов пока не поддерживается', 3000);
    }
  };

  const openVideoPlayer = async (fileId: string, fileName: string) => {
    try {
      const streamUrl = await videoService.getStreamUrl(fileId);

      setVideoPlayerState({
        isOpen: true,
        fileId,
        fileName,
        streamUrl,
      });
    } catch (error) {
      console.error('Error opening video player:', error);
      showToast('error', 'Не удалось открыть видео', 3000);
    }
  };

  const closeVideoPlayer = () => {
    setVideoPlayerState(null);
    loadContent();
    loadUnfinishedVideo();
  };

  const openImageLightbox = async (fileId: string, fileName: string) => {
    try {
      const imageUrl = await filesService.getStreamUrl(fileId);

      setImageLightboxState({
        isOpen: true,
        imageUrl,
        fileName,
      });
    } catch (error) {
      console.error('Error opening image lightbox:', error);
      showToast('error', 'Не удалось открыть изображение', 3000);
    }
  };

  const closeImageLightbox = () => {
    setImageLightboxState(null);
  };

  const openPdfViewer = async (fileId: string, fileName: string) => {
    try {
      const pdfUrl = await filesService.getStreamUrl(fileId);

      setPdfViewerState({
        isOpen: true,
        pdfUrl,
        fileName,
      });
    } catch (error) {
      console.error('Error opening PDF viewer:', error);
      showToast('error', 'Не удалось открыть PDF', 3000);
    }
  };

  const closePdfViewer = () => {
    setPdfViewerState(null);
  };

  const handleItemLongPress = (item: ContentItem) => {
    if (isMobile) {
      setIsSelectionMode(true);
      toggle(item.id);
    }
  };

  useEffect(() => {
    if (isMobile && !hasSelection && isSelectionMode) {
      setIsSelectionMode(false);
    }
  }, [hasSelection, isSelectionMode, isMobile]);

  const handleDelete = () => {
    const selectedItems = items.filter(item => selectedIds.has(item.id));
    setItemsToDelete(selectedItems);
    setIsDeleteModalOpen(true);
  };

  const handleMove = () => {
    const selectedItems = Array.from(selectedIds);
    console.log('Move items:', selectedItems);
  };

  const handleDownload = () => {
    const selectedItems = Array.from(selectedIds);
    console.log('Download items:', selectedItems);
  };

  const handleEdit = () => {
    if (selectionCount === 1) {
      const itemId = Array.from(selectedIds)[0];
      console.log('Edit item:', itemId);
    }
  };

  const handleContextMenu = (event: React.MouseEvent, item: ContentItem) => {
    if (!isMobile) {
      event.preventDefault();
      setContextMenu({
        x: event.clientX,
        y: event.clientY,
        item,
      });
    }
  };

  const handleContextMenuClose = () => {
    setContextMenu(null);
  };

  const handleContextOpen = (item: ContentItem) => {
    handleItemOpen(item);
    handleContextMenuClose();
  };

  const handleContextEdit = (item: ContentItem) => {
    console.log('Edit item:', item.id);
    handleContextMenuClose();
  };

  const handleContextRename = (item: ContentItem) => {
    setItemToRename(item);
    setIsRenameModalOpen(true);
    handleContextMenuClose();
  };

  const handleRename = () => {
    if (selectionCount === 1) {
      const itemId = Array.from(selectedIds)[0];
      const item = items.find(i => i.id === itemId);
      if (item) {
        setItemToRename(item);
        setIsRenameModalOpen(true);
      }
    }
  };

  const handleRenameSubmit = async (newName: string) => {
    if (!itemToRename) return;

    try {
      if (itemToRename.type === 'folder') {
        const updatedFolder = await foldersService.updateFolder(itemToRename.id, {
          name: newName,
        });

        setItems(prevItems =>
          prevItems.map(item =>
            item.id === itemToRename.id
              ? {
                  ...item,
                  name: updatedFolder.name,
                  updated_at: updatedFolder.updated_at,
                  folder: updatedFolder,
                }
              : item
          )
        );

        showToast('success', `Папка переименована в "${newName}"`, 4000);
      } else {
        const updatedFile = await filesService.updateFile(itemToRename.id, {
          name: newName,
        });

        setItems(prevItems =>
          prevItems.map(item =>
            item.id === itemToRename.id
              ? {
                  ...item,
                  name: updatedFile.name,
                  updated_at: updatedFile.updated_at,
                  file: updatedFile,
                }
              : item
          )
        );

        showToast('success', `Файл переименован в "${newName}"`, 4000);
      }

      setIsRenameModalOpen(false);
      setItemToRename(null);
    } catch (error) {
      console.error('Ошибка при переименовании:', error);
      throw error;
    }
  };

  const handleContextDelete = (item: ContentItem) => {
    setItemsToDelete([item]);
    setIsDeleteModalOpen(true);
    handleContextMenuClose();
  };

  const handleContextProperties = (item: ContentItem) => {
    console.log('Show properties for:', item.id);
    handleContextMenuClose();
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);

    try {
      const folderIds = itemsToDelete
        .filter(item => item.type === 'folder')
        .map(item => item.id);

      const fileIds = itemsToDelete
        .filter(item => item.type === 'file')
        .map(item => item.id);

      if (folderIds.length === 1) {
        await foldersService.deleteFolder(folderIds[0]);
      } else if (folderIds.length > 1) {
        await foldersService.deleteFolders(folderIds);
      }

      if (fileIds.length === 1) {
        await filesService.deleteFile(fileIds[0]);
      } else if (fileIds.length > 1) {
        await filesService.deleteFiles(fileIds);
      }

      const deletedIds = new Set(itemsToDelete.map(item => item.id));

      setItems(prevItems => {
        const remainingItems = prevItems.filter(item => !deletedIds.has(item.id));
        return remainingItems;
      });

      clearSelection();
      setIsDeleteModalOpen(false);
      setIsDeleting(false);

      const count = itemsToDelete.length;
      const message = count === 1
        ? `Удален ${itemsToDelete[0].type === 'folder' ? '1 папка' : '1 файл'}`
        : `Удалено элементов: ${count}`;

      showToast('success', message, 6000, {
        label: 'Отменить',
        onClick: () => {
          console.log('Undo delete');
        },
      });

    } catch (error) {
      setIsDeleting(false);
      showToast(
        'error',
        error instanceof Error ? error.message : 'Не удалось удалить элементы',
        5000
      );
    }
  };

  return (
    <Layout
      breadcrumbs={breadcrumbs}
      onNavigate={handleNavigate}
      onBack={handleBack}
      showBackButton={currentFolderId !== null}
    >
      {unfinishedVideo && (
        <ContinueBanner
          fileName={unfinishedVideo.fileName}
          fileId={unfinishedVideo.fileId}
          positionSeconds={unfinishedVideo.positionSeconds}
          durationSeconds={unfinishedVideo.durationSeconds}
          onContinue={handleContinueVideo}
        />
      )}

      <Toolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        dateFilter={dateFilter}
        onDateFilterChange={setDateFilter}
        sortField={sortField}
        sortOrder={sortOrder}
        onSortChange={setSort}
        viewMode={viewMode}
        onViewModeChange={handleViewModeChange}
        onCreateFolder={handleCreateFolder}
        onUploadFiles={handleUploadFiles}
      />

      <ActiveFilters
        searchQuery={searchQuery}
        dateFilter={dateFilter}
        sortField={sortField}
        sortOrder={sortOrder}
        onClearSearch={() => setSearchQuery('')}
        onClearDateFilter={() => setDateFilter(null)}
        onClearSort={clearSort}
        onClearAll={handleClearAllFilters}
      />

      <div className="max-w-7xl mx-auto">
        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-accent-primary border-t-transparent mb-4"></div>
              <p className="text-text-secondary">Загрузка...</p>
            </div>
          </div>
        ) : viewMode === ViewMode.Grid ? (
          <GridView
            items={sortedItems}
            selectedIds={selectedIds}
            onItemClick={handleItemClick}
            onItemDoubleClick={handleItemDoubleClick}
            onItemLongPress={handleItemLongPress}
            onItemContextMenu={handleContextMenu}
            isSelectionMode={isSelectionMode}
            isMobile={isMobile}
          />
        ) : (
          <ListView
            items={sortedItems}
            selectedIds={selectedIds}
            onItemClick={handleItemClick}
            onItemDoubleClick={handleItemDoubleClick}
            onItemLongPress={handleItemLongPress}
            onItemContextMenu={handleContextMenu}
            isSelectionMode={isSelectionMode}
            isMobile={isMobile}
          />
        )}
      </div>

      <SelectionActionBar
        selectedCount={selectionCount}
        onDelete={handleDelete}
        onMove={handleMove}
        onDownload={handleDownload}
        onEdit={handleEdit}
        onRename={handleRename}
        onClear={clearSelection}
      />

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={createContextMenuItems(contextMenu.item.type, {
            onOpen: () => handleContextOpen(contextMenu.item),
            onEdit: () => handleContextEdit(contextMenu.item),
            onRename: () => handleContextRename(contextMenu.item),
            onDelete: () => handleContextDelete(contextMenu.item),
            onProperties: () => handleContextProperties(contextMenu.item),
          })}
          onClose={handleContextMenuClose}
        />
      )}

      <CreateFolderModal
        isOpen={isCreateFolderModalOpen}
        onClose={() => setIsCreateFolderModalOpen(false)}
        onSubmit={handleCreateFolderSubmit}
        parentFolderId={currentFolderId}
      />

      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUpload={handleUploadSubmit}
        folderId={currentFolderId}
      />

      <DeleteModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        items={itemsToDelete}
        isDeleting={isDeleting}
      />

      {itemToRename && (
        <RenameModal
          isOpen={isRenameModalOpen}
          onClose={() => {
            setIsRenameModalOpen(false);
            setItemToRename(null);
          }}
          onSubmit={handleRenameSubmit}
          currentName={itemToRename.name}
          itemType={itemToRename.type}
        />
      )}

      {videoPlayerState && (
        <VideoPlayer
          fileId={videoPlayerState.fileId}
          fileName={videoPlayerState.fileName}
          streamUrl={videoPlayerState.streamUrl}
          onClose={closeVideoPlayer}
          autoResume={true}
        />
      )}

      {imageLightboxState && (
        <ImageLightbox
          imageUrl={imageLightboxState.imageUrl}
          fileName={imageLightboxState.fileName}
          onClose={closeImageLightbox}
        />
      )}

      {pdfViewerState && (
        <PdfViewer
          pdfUrl={pdfViewerState.pdfUrl}
          fileName={pdfViewerState.fileName}
          onClose={closePdfViewer}
        />
      )}
    </Layout>
  );
}
