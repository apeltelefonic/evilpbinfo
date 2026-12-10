#include <cstdio>
#include <queue>
int main(){int n,k;scanf("%d %d",&n,&k);std::queue<int>q;for(int i=1;i<=n;i++)q.push(i);while(!q.empty()){for(int i=1;i<k;i++){q.push(q.front());q.pop();}printf("%d ",q.front());q.pop();}puts("");}
