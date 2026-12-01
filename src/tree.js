/**
 * Hyprland esque camera splitting handler
 * Depth determines whether split = horizontal or vert
 */

/**
 * Add tile handling (adding siblings to existing leaf nodes)
 */

export function insertTile(root, targetId, newLeaf, depth = 0) {
    if (!root) {
        return newLeaf;
    }

    if (root.type === 'leaf') {
        if (!targetId || root.id === targetId) {
            return {
                type: 'split',
                id: 'split-${crypto.randomUUID()}',
                direction: depth % 2 === 0 ? 'row': 'column',
                first: root,
                second: newLeaf,
            };
        } 
        return root;
    }

    const updatedFirst = insertTile(root.first, targetId, newLeaf, depth + 1);
    const updatedSecond =
        updatedFirst === root.first
        ? insertTile(root.second, targetId, newLeaf, depth + 1)
        : root.second;

    return {
        ...root,
        first: updatedFirst,
        second: updatedSecond,
    };
}

/**
 * Removes a leaf node and collapses parent split back into surviving sibling.
 */

export function removeTile(root, targetId) {
    if (!root) {
        return null;
    }

    if (root.type === 'leaf') {
        return root.id === targetId ? null : root;
    }

    const nextFirst = removeTile(root.first, targetId);
    const nextSecond = removeTile(root.second, targetId);

    if (!nextFirst) return nextSecond;
    if (!nextSecond) return nextFirst;

    return {
        ...root,
        first: nextFirst,
        second: nextSecond,
    };
}