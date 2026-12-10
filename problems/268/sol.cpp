#include <cstdio>
#include <vector>
#include <numeric>
std::vector<int>p,sz;int f(int x){while(p[x]!=x)x=p[x]=p[p[x]];return x;}
bool un(int a,int b){a=f(a);b=f(b);if(a==b)return false;if(sz[a]<sz[b])std::swap(a,b);p[b]=a;sz[a]+=sz[b];return true;}
void init(int n){p.resize(n+1);std::iota(p.begin(),p.end(),0);sz.assign(n+1,1);}

int main(){int n,q;scanf("%d %d",&n,&q);init(n);while(q--){int o,x,y;scanf("%d %d %d",&o,&x,&y);if(o==1)un(x,y);else puts(f(x)==f(y)?"DA":"NU");}}
