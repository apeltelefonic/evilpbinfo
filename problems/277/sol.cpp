#include <cstdio>
#include <vector>
#include <algorithm>
int n;std::vector<long long>mx,lz;
void build(int k,int l,int r,const std::vector<long long>&a){if(l==r){mx[k]=a[l];return;}int m=(l+r)/2;build(2*k,l,m,a);build(2*k+1,m+1,r,a);mx[k]=std::max(mx[2*k],mx[2*k+1]);}
void add(int k,int l,int r,int a,int b,long long x){if(b<l||r<a)return;if(a<=l&&r<=b){mx[k]+=x;lz[k]+=x;return;}int m=(l+r)/2;add(2*k,l,m,a,b,x);add(2*k+1,m+1,r,a,b,x);mx[k]=std::max(mx[2*k],mx[2*k+1])+lz[k];}
long long qry(int k,int l,int r,int a,int b){if(b<l||r<a)return -4e18;if(a<=l&&r<=b)return mx[k];int m=(l+r)/2;return std::max(qry(2*k,l,m,a,b),qry(2*k+1,m+1,r,a,b))+lz[k];}
int main(){int q;scanf("%d %d",&n,&q);std::vector<long long>a(n+1);for(int i=1;i<=n;i++)scanf("%lld",&a[i]);mx.assign(4*n+4,0);lz.assign(4*n+4,0);build(1,1,n,a);
while(q--){int o,l,r;scanf("%d %d %d",&o,&l,&r);if(o==1){long long x;scanf("%lld",&x);add(1,1,n,l,r,x);}else printf("%lld\n",qry(1,1,n,l,r));}}
