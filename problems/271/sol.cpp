#include <cstdio>
#include <vector>
#include <numeric>
std::vector<int>p,sz;int f(int x){while(p[x]!=x)x=p[x]=p[p[x]];return x;}
bool un(int a,int b){a=f(a);b=f(b);if(a==b)return false;if(sz[a]<sz[b])std::swap(a,b);p[b]=a;sz[a]+=sz[b];return true;}
void init(int n){p.resize(n+1);std::iota(p.begin(),p.end(),0);sz.assign(n+1,1);}

int main(){int n,m,q;scanf("%d %d %d",&n,&m,&q);std::vector<int>a(m+1),b(m+1),del(q);std::vector<char>gone(m+1,0);for(int i=1;i<=m;i++)scanf("%d %d",&a[i],&b[i]);for(auto&d:del){scanf("%d",&d);gone[d]=1;}
init(n);int c=n;for(int i=1;i<=m;i++)if(!gone[i]&&un(a[i],b[i]))c--;std::vector<int>ans(q);for(int k=q-1;k>=0;k--){ans[k]=c;if(un(a[del[k]],b[del[k]]))c--;}for(int x:ans)printf("%d ",x);puts("");}
