import React, { forwardRef } from 'react';
import { FixedSizeList as List } from 'react-window';

interface VirtualListProps {
  items: any[];
  height: number;
  itemHeight: number;
  renderItem: (item: any, index: number) => React.ReactNode;
  className?: string;
  onLoadMore?: () => void;
  hasMore?: boolean;
  loading?: boolean;
}

/**
 * VirtualList - High-performance virtual scrolling component
 * 
 * Only renders visible items + buffer for optimal performance
 * Perfect for lists with 1000+ items
 * 
 * @example
 * <VirtualList
 *   items={posts}
 *   height={600}
 *   itemHeight={120}
 *   renderItem={(post, index) => <PostCard key={post.id} post={post} />}
 *   onLoadMore={loadMorePosts}
 *   hasMore={hasMore}
 * />
 */
const VirtualList: React.FC<VirtualListProps> = ({
  items,
  height,
  itemHeight,
  renderItem,
  className = '',
  onLoadMore,
  hasMore = false,
  loading = false
}) => {
  // Inner component for rendering each row
  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const item = items[index];
    
    // If we're near the end and have more items, trigger load
    if (onLoadMore && hasMore && !loading && index === items.length - 10) {
      onLoadMore();
    }

    if (!item) {
      return (
        <div style={style} className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600" />
        </div>
      );
    }

    return <div style={style}>{renderItem(item, index)}</div>;
  };

  return (
    <div className={className}>
      <List
        height={height}
        itemCount={items.length + (hasMore ? 1 : 0)}
        itemSize={itemHeight}
        width="100%"
        overscanCount={5} // Render 5 extra items above/below viewport
      >
        {Row}
      </List>
      
      {loading && (
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
          <span className="ml-3 text-slate-600">Loading more...</span>
        </div>
      )}
    </div>
  );
};

export default VirtualList;
