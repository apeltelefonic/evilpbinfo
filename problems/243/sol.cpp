#include <cstdio>
#include <vector>
#include <algorithm>
int main(){int n,m;scanf("%d %d",&n,&m);std::vector<std::vector<int>>g(n+1),h(n+1);for(int i=0;i<m;i++){int x,y;scanf("%d %d",&x,&y);g[x].push_back(y);h[y].push_back(x);}
std::vector<int>ord,it(n+1,0);std::vector<char>v(n+1,0);
for(int s=1;s<=n;s++)if(!v[s]){std::vector<int>st{s};v[s]=1;while(!st.empty()){int u=st.back();if(it[u]<(int)g[u].size()){int y=g[u][it[u]++];if(!v[y]){v[y]=1;st.push_back(y);}}else{ord.push_back(u);st.pop_back();}}}
std::vector<int>comp(n+1,0);int k=0,best=0;for(int i=n-1;i>=0;i--){int s=ord[i];if(comp[s])continue;k++;int sz=0;std::vector<int>st{s};comp[s]=k;while(!st.empty()){int u=st.back();st.pop_back();sz++;for(int y:h[u])if(!comp[y]){comp[y]=k;st.push_back(y);}}best=std::max(best,sz);}
printf("%d %d\n",k,best);}
