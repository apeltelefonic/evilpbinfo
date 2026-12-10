#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1103);
if(t==1){puts("5 3\n1 2 3 4 5\n1 3\n2 5\n4 4");return 0;}
int n=t<4?10:200000,q=t<4?20:200000;printf("%d %d\n",n,q);for(int i=0;i<n;i++)printf("%lld ",t==9?1000000000LL:(long long)(r()%2000000001)-1000000000);puts("");
for(int i=0;i<q;i++){int l=r()%n+1,rr=r()%n+1;if(l>rr)swap(l,rr);if(t==9){l=1;rr=n;}printf("%d %d\n",l,rr);}}
