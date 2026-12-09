#include <cstdio>
long long v[100005];
long long g(long long a,long long b){ while(b){ long long t=a%b; a=b; b=t; } return a; }
long long di(int l,int r){ if(l==r) return v[l]; int m=(l+r)/2; return g(di(l,m),di(m+1,r)); }
int main(){ int n; scanf("%d",&n); for(int i=0;i<n;i++) scanf("%lld",&v[i]); printf("%lld\n",di(0,n-1)); }
