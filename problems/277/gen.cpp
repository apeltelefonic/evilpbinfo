#include <bits/stdc++.h>
using namespace std;

// operatii aleatoare pe interval
void ops(mt19937&r,int n,int q,int kind,long long V,bool small){for(int i=0;i<q;i++){int o=r()%2+1;int l=r()%n+1,rr=r()%n+1;if(l>rr)swap(l,rr);if(small&&rr-l>5)rr=l+r()%5;
 if(kind==0){if(o==1)printf("1 %d %lld\n",l,(long long)(r()%(2*V+1))-V);else printf("2 %d %d\n",l,rr);}
 else if(kind==1){if(o==1)printf("1 %d %d %lld\n",l,rr,(long long)(r()%(2*V+1))-V);else printf("2 %d\n",l);}
 else{if(o==1)printf("1 %d %d %lld\n",l,rr,(long long)(r()%(2*V+1))-V);else printf("2 %d %d\n",l,rr);}}}

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*827);
if(t==1){puts("5 4\n1 2 3 4 5\n2 1 5\n1 1 2 10\n2 1 3\n2 3 5");return 0;}
int n=t<4?10:t==4?1:200000,q=t<4?20:200000;long long V=t<4?10:1000000000;printf("%d %d\n",n,q);
for(int i=0;i<n;i++)printf("%lld ",(long long)(r()%(2*V+1))-V);puts("");if(t==9){for(int i=0;i<q;i++){if(i%2==0)printf("1 1 %d %d\n",n,i%4?1000000000:-1000000000);else printf("2 1 %d\n",n);}return 0;}ops(r,n,q,2,V,t==6);}
