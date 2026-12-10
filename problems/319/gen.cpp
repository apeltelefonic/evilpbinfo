#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*1109);
if(t==1){puts("5 3\n1 3 2\n2 5 1\n4 4 10");return 0;}
int n=t<4?10:1000000,m=t<4?10:t==4?1:1000000;printf("%d %d\n",n,m);
for(int i=0;i<m;i++){int l=r()%n+1,rr=r()%n+1;if(l>rr)swap(l,rr);long long x=t==9?1000000000LL:(long long)(r()%2000000001)-1000000000;if(t==9){l=1;rr=n;}printf("%d %d %lld\n",l,rr,x);}}
