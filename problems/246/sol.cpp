#include <cstdio>
#include <vector>
int main(){int n;scanf("%d",&n);std::vector<int>t(n+1);std::vector<std::vector<int>>ch(n+1);int root=0;for(int i=1;i<=n;i++){scanf("%d",&t[i]);if(t[i])ch[t[i]].push_back(i);else root=i;}
std::vector<int>q{root},s(n+1,1);for(size_t h=0;h<q.size();h++)for(int y:ch[q[h]])q.push_back(y);for(int i=n-1;i>0;i--)s[t[q[i]]]+=s[q[i]];for(int i=1;i<=n;i++)printf("%d ",s[i]);puts("");}
