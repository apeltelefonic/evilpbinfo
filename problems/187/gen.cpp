#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*271);
if(t==1){puts("3 3 2\n1 2 3\n4 5 6\n7 8 9\n1 1 2 2\n2 2 3 3");return 0;}
int n=t<4?5:t==4?1:1000,m=t<4?6:t==5?1:1000,q=t<4?20:200000;printf("%d %d %d\n",n,m,q);
for(int i=0;i<n;i++){for(int j=0;j<m;j++)printf("%d ",t==9?1000000:(int)(r()%2000001)-1000000);puts("");}
for(int k=0;k<q;k++){int a=r()%n+1,b=r()%n+1,x=r()%m+1,y=r()%m+1;if(a>b)swap(a,b);if(x>y)swap(x,y);if(t==9){a=1;x=1;b=n;y=m;}printf("%d %d %d %d\n",a,x,b,y);}}
