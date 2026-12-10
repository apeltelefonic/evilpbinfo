#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<std::vector<int>>ch(n+1);int root=0;for(int i=1;i<=n;i++){int t;scanf("%d",&t);if(t)ch[t].push_back(i);else root=i;}
std::vector<int>d(n+1,0),q{root};int mx=0,c=0;for(size_t h=0;h<q.size();h++){int u=q[h];if(d[u]>mx){mx=d[u];c=0;}if(d[u]==mx)c++;for(int y:ch[u]){d[y]=d[u]+1;q.push_back(y);}}printf("%d %d\n",mx,c);}
