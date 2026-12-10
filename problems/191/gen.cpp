#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*293);
if(t==1){puts("4 5\n1 0 1 1 1\n1 1 1 1 1\n0 1 1 1 1\n1 1 1 1 0");return 0;}
if(t==2){puts("2 2\n0 0\n0 0");return 0;}
if(t==3){puts("1 1\n1");return 0;}
int n=t<6?10:1000,m=t<6?12:1000;if(t==6)m=1;printf("%d %d\n",n,m);
int p=t==4?2:t==5?5:t==7?50:t==8?400:t==9?1:20;
int bi=r()%(n/2+1),bj=r()%(m/2+1),bs=min(n-bi,m-bj)/2;
for(int i=0;i<n;i++){for(int j=0;j<m;j++){int x=r()%p!=0;if(t==9)x=1;if(t==10&&i>=bi&&i<bi+bs&&j>=bj&&j<bj+bs)x=1;printf("%d ",x);}puts("");}}
