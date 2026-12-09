#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*103+23);
 if(t==1){puts("8 6\n1 2\n2 3\n3 1\n4 5\n6 7\n7 6");return 0;}
 int n=t==2?1:t<=4?10:t<=6?1000:100000;int m=t==2?0:t==3?0:t<=4?6:t<=6?700:(t==10?99999:t==9?200000:60000);
 printf("%d %d\n",n,m);for(int i=0;i<m;i++){int x,y;if(t==10){x=i+1;y=i+2;}else{x=r()%n+1;y=r()%n+1;}printf("%d %d\n",x,y);}}
