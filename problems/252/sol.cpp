#include <cstdio>
#include <bitset>
int main(){int n,s=0;scanf("%d",&n);std::bitset<100001>b;b[0]=1;for(int i=0;i<n;i++){int x;scanf("%d",&x);s+=x;b|=b<<x;}for(int h=s/2;h>=0;h--)if(b[h]){printf("%d\n",s-2*h);break;}}
